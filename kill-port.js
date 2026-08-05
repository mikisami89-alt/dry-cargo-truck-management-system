#!/usr/bin/env node

import { freePort } from "./scripts/freePort.mjs";

const PORT = process.env.PORT || 5001;

const result = await freePort(PORT);
if (result.freed) {
  console.log(`Port ${PORT} is now free`);
} else {
  console.log(`Port ${PORT} was already free`);
}
