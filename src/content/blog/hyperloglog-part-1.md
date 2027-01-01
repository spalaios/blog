---
title: "HyperLogLog, part 1: the cost of counting a billion users"
date: 2025-05-01
excerpt: "Counting unique users with a HashMap is easy until you reach a billion. Here's how much memory it takes, and why we need another approach."
image: ../../assets/images/cubes_5.png
---

Let's start with problem statements :

You are a software engineer who has been tasked to build a feature/api where you show the count of either of these requests :

- total unique users who have visited your website
- total unique search queries done on your platform
- total unique IP addresses visiting a server

A generalised version of the above problems statements will be: Give the cardinality of all the items

## Example :

```js
[
  { "id": 1, "name": "Alice" },
  { "id": 2, "name": "Bob" },
  { "id": 1, "name": "Alice" }
]
```

If we measure the cardinality by "id", then cardinality = 2

![Five cubes in different colors: red, blue, green, yellow and purple](../../assets/images/cubes_5.png)

Total unique(cardinality) cubes = 5

Now that we understand the requirement, the obvious solution that comes to mind is using a HashMap to track the unique items. Let's walk through the process with our 5 cubes:

- We start with an empty HashMap
- We iterate through each cube
- For each cube, we check if it's already a key in our HashMap
- If the cube is already in the map, we've seen it before, so we do nothing
- If the cube is **not** in the map, we add it as a new key
- Once we've processed all cubes, the number of entries in the HashMap gives us the total count of unique cubes

## What if we increase the size of the cubes to say 1 billion ?

![A dense grid of countless tiny multicolored cubes](../../assets/images/cubes_billion.png)

if we were to follow the hashmap building process here's how our hashmap would have looked

```js
[
  {
    "cube_bright_green": 1,
    "cube_red": 1,
    "cube_blue": 1,
    "cube_gold": 1,
    "cube_blue_violet": 1,
    ...
    // and so on, up to billion of unique entries
  }
]
```

You see the problem above a billion unique entries would have been created ?

Let's calculate the approximate total space that will be consumed if the hashmap has 1 billion entries

```text
Key : "cube_bright_green" (string)
  . Avg string length ~20 characters
  . UTF-16 encoding : 2 bytes/character -> 20 * 2 = 40 bytes
  . Object overhead + hash + pointers : ~24 bytes
  . Total key size ~ 64 bytes
```

```text
Value : int
  . Just an integer -> 4 bytes
  . Padding + reference overhead → ~12–16 bytes in object form
```

```text
HashMap overhead per entry
  . Entry object overhead (hash, key ref, value ref, next pointer): ~32 bytes
```

```text
Key:        ~64 bytes
Value:      ~16 bytes
Entry node: ~32 bytes
-------------------------
Total:      ~112 bytes per entry

Final Calculation for 1 billion+ will be
1,000,000,000 × 112 bytes = 112,000,000,000 bytes = 112 GB
```

Assuming the hashmap with load factor of **0.75** means the hashmap will resize **when it's 75% full**, so to support 1 billion entries, the capacity needs to be larger than 1 billion **(1/0.75 = 1.33)**, so that will shoot up the memory space to **~150GB**

**NOTE** : The estimates above is done for HashMap used in Java and can vary based on the JVM runtime, architecture and specific object implementation

What problems would we face if we went ahead with this solution:

- You would need a high memory machine (>= 256 GB RAM). Making it an expensive choice
- Lookup performance would degrade
  - While the avg lookup is O(1), collisions can make worst-case O(n) in a poorly implemented hashmap or O(log n) in tree based used in some languages (Java 8+)
  - Even avg case can slow down due to cache misses with a massive memory footprint
- Garbage collection and rehashing could cause major performance hits
  - The 1 billion keys of the hashmap are live and have to be maintained in the heap memory directly putting a lot of pressure on the garbage collector. With this scale, stop the world GC pauses can last seconds to minutes
  - Rehashing a map with million or billions of entries is a very expensive operation that can pause your application

But if a simple HashMap consumes hundreds of gigabytes, how can anything track billions of unique items in just kilobytes? The answer lies in a clever probabilistic approach. In [Part 2](/blog/hyperloglog-part-2), we'll lift the hood on HyperLogLog and see exactly how it achieves this seemingly impossible feat
