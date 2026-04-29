import chalk from 'chalk';
import { apiCall } from '../lib/api';
import { requireAuth } from '../lib/auth';
import Table from 'cli-table3';

export async function whoamiCommand(): Promise<void> {
  requireAuth();
  const res = await apiCall('get', '/auth/whoami');
  const u = res.data;

  const table = new Table({ style: { head: ['cyan'] } });
  table.push(
    { Username: chalk.bold('@' + u.username) },
    { Email: u.email || 'N/A' },
    { Role: u.role === 'admin' ? chalk.red('admin') : chalk.blue('analyst') },
    { ID: u.id },
  );
  console.log(table.toString());
}