#!/usr/bin/env node

import { createCLI } from './cli.js';

const cli = createCLI();
cli.parse();
