#!/usr/bin/env node
import { Command } from 'commander';
import { loginCommand } from './commands/login';
import { logoutCommand } from './commands/logout';
import { whoamiCommand } from './commands/whoami';
import {
  profilesListCommand,
  profilesGetCommand,
  profilesSearchCommand,
  profilesCreateCommand,
  profilesExportCommand,
} from './commands/profiles';

const program = new Command();

program
  .name('insighta')
  .description('Insighta Labs+ CLI')
  .version('1.0.0');

// ── Auth ──────────────────────────────────────────────────────────────────

program
  .command('login')
  .description('Login with GitHub')
  .action(loginCommand);

program
  .command('logout')
  .description('Logout and clear credentials')
  .action(logoutCommand);

program
  .command('whoami')
  .description('Show current logged in user')
  .action(whoamiCommand);

// ── Profiles ──────────────────────────────────────────────────────────────

const profiles = program
  .command('profiles')
  .description('Manage profiles');

profiles
  .command('list')
  .description('List profiles with optional filters')
  .option('--gender <gender>', 'Filter by gender (male|female)')
  .option('--country <country>', 'Filter by country code (e.g. NG)')
  .option('--age-group <ageGroup>', 'Filter by age group (child|teenager|adult|senior)')
  .option('--min-age <minAge>', 'Minimum age')
  .option('--max-age <maxAge>', 'Maximum age')
  .option('--sort-by <sortBy>', 'Sort field (age|created_at|gender_probability)')
  .option('--order <order>', 'Sort order (asc|desc)')
  .option('--page <page>', 'Page number', '1')
  .option('--limit <limit>', 'Page size', '10')
  .action(profilesListCommand);

profiles
  .command('get <id>')
  .description('Get a single profile by ID')
  .action(profilesGetCommand);

profiles
  .command('search <query>')
  .description('Natural language search')
  .option('--page <page>', 'Page number', '1')
  .option('--limit <limit>', 'Page size', '10')
  .action(profilesSearchCommand);

profiles
  .command('create')
  .description('Create a new profile (admin only)')
  .requiredOption('--name <name>', 'Profile name')
  .action(profilesCreateCommand);

profiles
  .command('export')
  .description('Export profiles as CSV')
  .option('--format <format>', 'Export format', 'csv')
  .option('--gender <gender>', 'Filter by gender')
  .option('--country <country>', 'Filter by country code')
  .action(profilesExportCommand);

program.parse(process.argv);