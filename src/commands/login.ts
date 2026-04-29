import * as http from 'http';
import * as crypto from 'crypto';
import * as readline from 'readline';
import axios from 'axios';
import open from 'open';
import chalk from 'chalk';
import ora from 'ora';
import { saveCredentials } from '../lib/auth';

const BASE_URL = process.env.INSIGHTA_API_URL || 'http://localhost:8000';
const CLI_PORT = 9876;

export async function loginCommand(): Promise<void> {
  const state = crypto.randomBytes(16).toString('hex');
  const code_verifier = crypto.randomBytes(32).toString('base64url');
  const code_challenge = crypto
    .createHash('sha256')
    .update(code_verifier)
    .digest('base64url');

  return new Promise((resolve, reject) => {
    const server = http.createServer(async (req, res) => {
      if (!req.url?.startsWith('/callback')) {
        res.end('Not found');
        return;
      }

      const url = new URL(req.url, `http://localhost:${CLI_PORT}`);
      const returnedState = url.searchParams.get('state');
      const code = url.searchParams.get('code');

      if (returnedState !== state) {
        res.writeHead(400);
        res.end('<h2>State mismatch. Login failed. Close this tab.</h2>');
        server.close();
        reject(new Error('State mismatch'));
        return;
      }

      const spinner = ora('Exchanging token with backend...').start();

      try {
        const { data } = await axios.post(
          `${BASE_URL}/auth/github/cli/token`,
          { code, code_verifier, state },
        );

        saveCredentials({
          access_token: data.access_token,
          refresh_token: data.refresh_token,
          username: data.username,
        });

        spinner.succeed(chalk.green(`Logged in as @${data.username}`));
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end('<h2>Login successful! You can close this tab.</h2>');
        server.close();
        resolve();
      } catch (err: any) {
        spinner.fail('Login failed');
        res.writeHead(500);
        res.end('<h2>Login failed. Check your terminal.</h2>');
        server.close();
        reject(err);
      }
    });

    server.listen(CLI_PORT, async () => {
      const params = new URLSearchParams({
        state,
        code_challenge,
      });
      const url = `${BASE_URL}/auth/github/cli?${params}`;
      console.log(chalk.cyan('\nOpening GitHub login in your browser...'));
      console.log(chalk.gray(`If it doesn't open, visit: ${url}\n`));
      await open(url);
    });

    // Timeout after 5 minutes
    setTimeout(() => {
      server.close();
      console.error(chalk.red('\nLogin timed out. Please try again.'));
      process.exit(1);
    }, 5 * 60 * 1000);
  });
}