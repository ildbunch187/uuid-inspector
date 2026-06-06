# uuid-inspector

Generate UUID v4 values and inspect existing UUIDs. The inspector reports the version nibble, variant bits, and raw fields without any npm dependencies.

```sh
node --experimental-strip-types src/cli.ts --inspect 550e8400-e29b-41d4-a716-446655440000
```

Generate a fresh UUID with `--generate`. Run the tests with `npm test`.

Exit code 2 means invalid input or arguments.
