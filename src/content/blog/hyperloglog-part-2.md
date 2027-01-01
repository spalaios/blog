---
title: "HyperLogLog, part 2: counting billions in under 1 KB"
date: 2025-07-14
excerpt: "How HyperLogLog uses hashing, leading zeros and buckets to estimate huge unique counts with about 3% error, worked through step by step."
image: ../../assets/images/single_head.png
---

To understand HyperLogLog, let's start with basic coin flip probabilities

![One coin showing heads](../../assets/images/single_head.png)

The probability of getting head from a single coin is 1/2

![Five coins, all showing heads](../../assets/images/five_heads.png)

The probability of getting all coins with head is 1/2<sup>5</sup>

![Twenty coins, all showing heads](../../assets/images/twenty_heads.png)

The probability of getting all coins with head is 1/2<sup>20</sup>

We can generalize this pattern. The probability of getting k consecutive heads is 1/2<sup>k</sup>

**Here's the core insight:** if you observe 5 consecutive heads, you've likely made around 32 (2<sup>5</sup>) total flips. Similarly, seeing 20 consecutive heads suggests approximately 1,048,576 total flips

HyperLogLog builds on this principle. When we see k consecutive heads, we estimate that 2<sup>k</sup> total flips might have occurred. **This 2<sup>k</sup> value represents our estimate of unique elements encountered**

![Five cubes in different colors: red, blue, green, yellow and purple](../../assets/images/cubes_5.png)

Now let's apply this coin flip concept to our cube colors. We'll pass each color through a hash function that generates a 32 or 64-bit binary string

**Why use binary strings?** Think of each bit as a coin flip result. A '0' represents heads, and '1' represents tails. The entire binary string simulates a sequence of coin flips, where each bit has an equal probability of being 0 or 1

Let's see this in action with our cube colors

Here I have passed all the cube colors into the hash function and generated its corresponding binary string

```text
red :    0010011010001101110000011100100011001110111010000101011101001010
blue :   0000110000111011011000000000111000110001001100111100011110001001
green :  0000101110011110000001110101111111100001010101100001101000111110
yellow : 0000111110100100100010000101101010111001000010011110011100000101
purple : 0001000100101001000110000010010010100000010110001011111101010101
```

**Note** : I have used **xxHash** hash function to generate the binary string here since it is fast, non-cryptographic and has good distribution. Output may vary depending on the seed value used by the hash function.

Next, we examine the leading zeros in each binary string. We store the longest run of leading 0s among all strings we've processed. In our example, blue, green, and yellow each have 4 leading zeros

Why focus on the maximum leading zeros? This value estimates our total unique elements. With 4 leading zeros, we estimate 2<sup>4</sup> = 16 unique colors

However, there's a clear problem with this approach. Our estimate of 16 is far from the actual count of 5 colors. This gets worse with extreme cases

Consider this scenario: suppose one color generated this binary string:

```text
blue : 0000000000000000000000000000000000000000000000000000000000000001
```

as per our logic the largest leading 0s will be 63 which means we might have seen 2<sup>63</sup> colors till now which obviously orders of magnitude far from what we have

This illustrates the fundamental flaw in our single-value approach. One outlier can completely skew our estimate

To solve this skew problem, we introduce buckets. Each bucket receives hash values and stores the maximum leading zeros found within that bucket

But why do buckets help? They leverage several statistical principles:

- The law of large numbers kicks in with multiple samples
- Averaging many estimates produces stable results
- Extreme outliers get diluted across the population

Think of this like a product rating system. A single 5-star review isn't very meaningful. However, averaging 1,000+ ratings gives you a trustworthy result. Similarly, more buckets reduce our error rate, though they require additional memory

Let's use 1024 buckets for our example, indexed from 0 to 1023

How do we assign our binary string to our buckets?

- Take the first n (10 in our case hence 1024 buckets) bits of each binary string
- Convert these bits to a decimal value (this becomes the bucket index)
- Count the leading zeros in the remaining bits
- Store this count in the corresponding bucket

Let's walk through this process with our cube colors :

```text
red  :  0010011010 - 001101110000011100100011001110111010000101011101001010
the first 10 bits : 0010011010 -> 154
remaining bits : 001101110000011100100011001110111010000101011101001010 -> leading 0s is 2 (0s from start of the string)
So we will store 3 in bucket index 154
```

```text
blue : 0000110000 - 111011011000000000111000110001001100111100011110001001
the first 10 bits - 0000110000 -> 48
remaining bits - 111011011000000000111000110001001100111100011110001001 -> leading 0s is 0
So we will store 1 in bucket index 48
```

```text
green : 0000101110 - 011110000001110101111111100001010101100001101000111110
the first 10 bits - 0000101110 -> 46
remaining bits - 011110000001110101111111100001010101100001101000111110 -> leading 0s is 1
So we will store 2 in bucket index 46
```

```text
yellow :  0000111110 - 100100100010000101101010111001000010011110011100000101
the first 10 bits - 0000111110 -> 62
remaining bits - 100100100010000101101010111001000010011110011100000101 -> leading 0s is 0
So we will store 1 in bucket index 62
```

```text
purple :  0001000100 - 101001000110000010010010100000010110001011111101010101
the first 10 bits - 0001000100 -> 68
remaining bits - 101001000110000010010010100000010110001011111101010101 -> leading 0s is 0
So we will store 1 in bucket index 68
```

NOTE :

- if in case the same bucket no. appears and if the leading zero count is greater than what is present in that bucket index we update it
- we are adding +1 to every value (reason explained later)

<div class="table-wrap" tabindex="0" role="region" aria-label="Hash table of color data">
  <table>
    <caption>Hash Table: Color Data with Leading Zeros Analysis</caption>
    <thead><tr><th>Color</th><th>Bucket Index</th><th>Remaining Bits (truncated)</th><th>Leading Zeros</th><th>Stored Value</th></tr></thead>
    <tbody>
      <tr><td><span class="swatch" style="background:#d93a2b"></span>red</td><td><b>154</b> <code>0010011010</code></td><td><code>00110111...</code></td><td>2</td><td><b>3</b></td></tr>
      <tr><td><span class="swatch" style="background:#2a68a8"></span>blue</td><td><b>48</b> <code>0000110000</code></td><td><code>11101101...</code></td><td>0</td><td><b>1</b></td></tr>
      <tr><td><span class="swatch" style="background:#238260"></span>green</td><td><b>46</b> <code>0000101110</code></td><td><code>01111000...</code></td><td>1</td><td><b>2</b></td></tr>
      <tr><td><span class="swatch" style="background:#f7b91a"></span>yellow</td><td><b>62</b> <code>0000111110</code></td><td><code>10010010...</code></td><td>0</td><td><b>1</b></td></tr>
      <tr><td><span class="swatch" style="background:#85509a"></span>purple</td><td><b>68</b> <code>0001000100</code></td><td><code>10100100...</code></td><td>0</td><td><b>1</b></td></tr>
    </tbody>
  </table>
</div>

**Key Insights:**

- Red has the highest number of leading zeros (2) → stored value 3
- Blue, yellow, and purple all have 0 leading zeros → stored value 1
- Green has 1 leading zero → stored value 2
- Formula: ρ = LZ + 1, where ρ (rho) is the stored value and LZ is the count of leading zeros
- Bucket Index Range: 46 - 154, 10-bit binary values converted to decimal for hash table indexing

**NOTE :** LZ stands for leading zeros

```text
Why stored value is LZ + 1 ?

HyperLogLog works with the formula -> Z = ∑(2^-M[i]) for i = 1 to m

Where :
m = number of buckets (e.g., 1024)
M[i] = the stored value in bucket i (which is LZ + 1)
Z = a value used in the cardinality estimate
```

So if you store just LZ(leading zero) and some bucket ends up storing LZ=0, it means,

- the element had 1 as the first bit
- So we'd store 0
- Then as per the formula given above 2<sup>-0</sup> = 1 which overpowers the average because values like 2<sup>-6</sup> = 0.015625 or 2<sup>-10</sup> = 0.000976 comparing the result 1 seems very large and mess up the estimate so if we store LZ+1 then for 0 we store 1 as the count. so 2<sup>-1</sup> = 0.5 which is still greater than other values but not overpowering as 1

Rule of Thumb: You choose n (number of bits for bucket index) based on the desired error rate.

<div class="table-wrap" tabindex="0" role="region" aria-label="Error rate by bucket count">
  <table>
    <caption>Error Rate vs Buckets Performance Analysis</caption>
    <thead><tr><th>n</th><th>Buckets (m = 2<sup>n</sup>)</th><th>Relative Error (%)</th><th>Memory (at 1 byte per bucket)</th></tr></thead>
    <tbody>
      <tr><td><b>4</b></td><td>16</td><td>~26%<span class="error-bar" style="width:104px"></span></td><td>16</td></tr>
      <tr><td><b>5</b></td><td>32</td><td>~18%<span class="error-bar" style="width:72px"></span></td><td>32</td></tr>
      <tr><td><b>6</b></td><td>64</td><td>~13%<span class="error-bar" style="width:52px"></span></td><td>64</td></tr>
      <tr><td><b>10</b></td><td>1,024</td><td>~3.2%<span class="error-bar" style="width:12.8px"></span></td><td>1,024</td></tr>
      <tr><td><b>12</b></td><td>4,096</td><td>~1.6%<span class="error-bar" style="width:6.4px"></span></td><td>4,096</td></tr>
      <tr><td><b>14</b></td><td>16,384</td><td>~0.81%<span class="error-bar" style="width:3.24px"></span></td><td>16,384</td></tr>
    </tbody>
  </table>
</div>

**Key Performance Insights:**

- Higher bucket count (n) significantly reduces error rate
- Memory usage scales linearly with bucket count (1:1 ratio)
- Sweet spot: n=10-12 offers good accuracy with reasonable memory usage
- Trade-off: Accuracy ↑ as Memory ↑. Halving the error rate takes about 4x the buckets

Now we can apply the HyperLogLog formula

```text
E = α_m * m^2 / Z

Where:
Z = defined above
m = number of buckets (i.e. 2^n)
M[i] = value stored in bucket i (which is LZ + 1)
α_m = bias correction constant, depends on m
Z = sum of 2^-M[i] across all buckets
```

**What is α_m?**  
α_m (alpha-m) is a bias correction constant that's essential for accurate cardinality estimation in probabilistic counting algorithms like HyperLogLog

**Why do we need α_m?**  
Without this correction factor, our cardinality estimates would be biased consistently too low or too high depending on how many buckets (m) we're using in our hash table. The value of this constant depends on the no. of buckets

```text
If m = 16:      αₘ = 0.673
If m = 32:      αₘ = 0.697
If m = 64:      αₘ = 0.709
If m ≥ 128:     αₘ = 0.7213 / (1 + 1.079 / m)
```

so in our case since our bucket count m = 1024 our constant value is 0.720544

Using this formula our total color counts for HLL comes around 740 which is very high. This happens because most buckets remain empty, contributing 2^0 = 1 to our calculation. These empty buckets artificially inflate the average

For small cardinalities, HyperLogLog switches to a more accurate method: linear counting

```text
So if the E (estimate) <= (5 / 2) * m

Formula for linear counting

E = m * ln(m / V)

Where :
E = estimated number of unique elements
m = total number of buckets (e.g., 1024)
V = number of buckets that still have the value 0
ln = natural logarithm (log base e)

Using the formula we get :

E = 1024 * ln(1024 / 1019)
  ≈ 1024 * ln(1.0049)
  ≈ 1024 * 0.00489
  ≈ 5
```

So the estimate is 5 unique elements, which is accurate if you've only seen 5

Now let's calculate the storage requirements for our HyperLogLog system

```text
With a 64-bit hash function:
a. Maximum leading zeros: 54 (10 of the 64 bits pick the bucket)
b. Maximum LZ + 1 value: 55
c. Bits needed to store 0-55: 6 bits per bucket

This gives us our final storage calculation:
a. m = 1024 buckets
b. 6 bits per bucket

1024 buckets * 6 bits = 6144 bits = 6144 / 8 = 768 bytes = 0.75 KB
```

The total space required will be **0.75 KB**

**Sparse Encoding (Optional Optimization)**  
For small cardinalities, you can use a sparse representation:  
Instead of allocating memory for all buckets  
Store only non-zero entries using (bucket index, value) pairs  
This can shrink usage to hundreds of bytes for small datasets  
Redis and Google BigQuery use this trick: start sparse, switch to dense when needed

**Final Thoughts on Why HyperLogLog is awesome**  
a. Tracks billions of unique values in just kilobytes  
b. gives an estimate (not exact), but that's often good enough  
c. Used in Redis, Google BigQuery, Postgres etc
