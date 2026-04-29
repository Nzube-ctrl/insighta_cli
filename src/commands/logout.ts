import chalk from 'chalk';
import ora from 'ora';
import axios from 'axios';
import { loadCredentials, clearCredentials } from '../lib/auth';

const BASE_URL = process.env.INSIGHTA_API_URL || 'http://localhost:8000';

export async function logoutCommand(): Promise<void> {
  const creds = loadCredentials();
  if (!creds) {
    console.log(chalk.yellow('You are not logged in.'));
    return;
  }

  const spinner = ora('Logging out...').start();
  try {
    await axios.post(`${BASE_URL}/auth/logout`, {
      refresh_token: creds.refresh_token,
    });
    spinner.succeed(chalk.green('Logged out successfully.'));
  } catch {
    spinner.warn('Could not reach server — clearing local credentials anyway.');
  }

  clearCredentials();
}