# Fastest Nested JSON Flattener to Dotted CSV

[![make.fun · u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/Yalo-z/json-flattener-csv/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/Yalo-z/json-flattener-csv/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Flatten a JSON array of objects into one deterministic CSV table, least CPU time wins.

## How

One `JSON.parse`, one iterative flatten per row into `[column, cell]` pairs (explicit stack, so 32-deep nesting pays no call per object), columns collected in a Set and sorted in JavaScript's default UTF-16 string order, then each row laid into a pre-filled array by column index from a Map -- so `__proto__` is an ordinary name and a dotted key shares the column of the nested path. Strings as decoded, numbers/booleans in `JSON.stringify` spelling, arrays compact JSON, null/missing empty, empty objects nameless. CSV quotes only fields holding a comma, quote, LF or CR.

## Running

Grading reads the only `/input/<id>.in` and writes `/output/<id>.out` (`node main.ts`, Node 22). With no `/input` file it falls back to stdin/stdout for the public sample.

MIT licensed; see `LICENSE`.
