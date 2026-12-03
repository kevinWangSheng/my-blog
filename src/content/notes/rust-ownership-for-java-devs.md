---
title: "Rust 所有权与借用：写给 Java 工程师的心智迁移指南"
summary: "从 JVM GC 切换到编译期所有权模型，真正卡住人的不是语法，而是把“对象图”改写成“树状数据流”的思维方式。"
publishedAt: 2026-11-28
category: "技术实践"
tags: ["Rust", "Java", "技术实践"]
readingTime: "7 min"
featured: true
---

## 为什么 Java 工程师初学 Rust 总会撞墙？

写了几年 Java 之后，大脑里默认有一套非常舒适的隐式假设：**对象可以随便被多处引用，什么时候释放交给 GC 兜底**。所以在写业务代码时，双向引用、观察者回调、共享可变状态几乎是肌肉记忆。

切到 Rust 之后，借用检查器（Borrow Checker）会在编译期直接拦下这种写法：同一时间，要么允许多个不可变借用（`&T`），要么只允许一个可变借用（`&mut T`）。

> 核心洞察：Rust 的所有权不是在“折磨你写更复杂的指针”，而是在逼你把隐式的共享状态显式化。

## 从“引用共享”转向“值传递与局部借用”

在 Java 里，我们习惯把一个大 `Context` 对象一路透传，在深层方法里顺手修改它的字段：

```java
public void processOrder(OrderContext ctx) {
    var items = ctx.getItems();
    ctx.setStatus(Status.PROCESSING); // 随时随地可变修改
    items.forEach(item -> ctx.addAuditLog(item.id()));
}
```

如果把这种结构原封不动翻译成 Rust，很快就会遇到 `cannot borrow *ctx as mutable because it is also borrowed as immutable` 的经典报错。

更符合 Rust 习惯的做法是**拆开只读输入与状态输出**，把变更收拢到清晰的边界里：

```rust
struct OrderItem {
    id: u64,
    price_cents: u32,
}

fn collect_audit_ids(items: &[OrderItem]) -> Vec<u64> {
    items.iter().map(|item| item.id).collect()
}

fn main() {
    let items = vec![
        OrderItem { id: 101, price_cents: 2990 },
        OrderItem { id: 102, price_cents: 4500 },
    ];
    let audit_ids = collect_audit_ids(&items);
    println!("audited: {:?}", audit_ids);
}
```

## 三个立竿见影的实战习惯

### 1. 先用 `clone()` 跑通，再谈零拷贝优化

很多新手一开始就执着于给每个结构体加上 `<'a>` 生命周期标注，结果被编译器劝退。写小工具或原型时，**拥有所有权（`String`、`Vec<T>`）+ 适度 `.clone()`** 往往是最快的路径，等热路径明确后再引入 `&str` 或 `Cow<'_, str>`。

### 2. 用索引（Index）代替自引用指针

在 Java 里写图结构、缓存节点双向链表很自然；在 Rust 里，与其和 `Rc<RefCell<Node>>` 搏斗，不如直接把节点放进 `Vec<Node>`，用 `usize` 下标或 `slotmap` 表示边关系。不仅借用检查一路绿灯，CPU 缓存局部性还更好。

### 3. 把 `Result` 当作领域建模的一部分

Java 的受检异常常常让人烦躁，而 Rust 的 `Result<T, E>` 配合 `?` 操作符和 `thiserror` / `anyhow`，让错误流非常干净：库代码用枚举精确表达失败原因，应用入口用 `anyhow::Result` 统一兜底。

## 小结

写 Rust 最大的收获，并不是每天在业务里用上它，而是回到 Java 代码库时，你会下意识地减少共享可变状态、缩小锁粒度、让数据流变得更诚实。
