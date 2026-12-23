# Inspector Cordis Tree Snapshot Over Limit

Some Inspector builds prune by payload size, but when writing state they also count the topic, timestamps and the rest. When the tree is close to the byte limit, the write can still exceed it even if pruning succeeded.

The host and the renderer each reserve 1 KiB for the record envelope. If the Cordis tree is still rejected for exceeding the state limit, the buffer keeps the previous frame and the next update can still be published. Overruns on other topics, collector errors, serialization errors and listener exceptions continue to be reported per the host's existing semantics. The implementation matches only the over-limit branch after rollback and does not wrap the entire publish callback.

The regression test exercises the buffer's methods, covering normal enqueue, keeping the old value after an overrun, withdrawing when there is no old value, overruns on other topics, and exception propagation. It can be run with `node --test test/inspector-budget.test.mjs`.
