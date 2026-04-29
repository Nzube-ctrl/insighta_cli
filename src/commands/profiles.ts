import * as fs from 'fs';
import * as path from 'path';
import chalk from 'chalk';
import ora from 'ora';
import { apiCall } from '../lib/api';
import { requireAuth } from '../lib/auth';
import { printProfilesTable, printPagination, printProfile } from '../lib/table';

export async function profilesListCommand(opts: {
  gender?: string;
  country?: string;
  ageGroup?: string;
  minAge?: string;
  maxAge?: string;
  sortBy?: string;
  order?: string;
  page?: string;
  limit?: string;
}): Promise<void> {
  requireAuth();
  const spinner = ora('Fetching profiles...').start();

  const params = new URLSearchParams();
  if (opts.gender)   params.set('gender', opts.gender);
  if (opts.country)  params.set('country_id', opts.country);
  if (opts.ageGroup) params.set('age_group', opts.ageGroup);
  if (opts.minAge)   params.set('min_age', opts.minAge);
  if (opts.maxAge)   params.set('max_age', opts.maxAge);
  if (opts.sortBy)   params.set('sort_by', opts.sortBy);
  if (opts.order)    params.set('order', opts.order);
  if (opts.page)     params.set('page', opts.page);
  if (opts.limit)    params.set('limit', opts.limit);

  const query = params.toString() ? `?${params}` : '';
  const res = await apiCall('get', `/api/profiles${query}`);

  spinner.stop();
  printProfilesTable(res.data);
  printPagination(res);
}

export async function profilesGetCommand(id: string): Promise<void> {
  requireAuth();
  const spinner = ora('Fetching profile...').start();
  const res = await apiCall('get', `/api/profiles/${id}`);
  spinner.stop();
  printProfile(res.data);
}

export async function profilesSearchCommand(
  query: string,
  opts: { page?: string; limit?: string },
): Promise<void> {
  requireAuth();
  const spinner = ora('Searching...').start();

  const params = new URLSearchParams({ q: query });
  if (opts.page)  params.set('page', opts.page);
  if (opts.limit) params.set('limit', opts.limit);

  const res = await apiCall('get', `/api/profiles/search?${params}`);
  spinner.stop();
  printProfilesTable(res.data);
  printPagination(res);
}

export async function profilesCreateCommand(opts: { name: string }): Promise<void> {
  requireAuth();
  const spinner = ora(`Creating profile for "${opts.name}"...`).start();
  const res = await apiCall('post', '/api/profiles', { name: opts.name });
  spinner.succeed(chalk.green('Profile created!'));
  printProfile(res.data);
}

export async function profilesExportCommand(opts: {
  format?: string;
  gender?: string;
  country?: string;
}): Promise<void> {
  requireAuth();
  const spinner = ora('Exporting profiles...').start();

  const params = new URLSearchParams();
  if (opts.format)  params.set('format', opts.format || 'csv');
  if (opts.gender)  params.set('gender', opts.gender);
  if (opts.country) params.set('country_id', opts.country);

  // Need raw axios for CSV download
  const { loadCredentials } = await import('../lib/auth');
  const axios = (await import('axios')).default;
  const creds = loadCredentials()!;
  const BASE_URL = process.env.INSIGHTA_API_URL || 'http://localhost:8000';

  const response = await axios.get(
    `${BASE_URL}/api/profiles/export?${params}`,
    {
      headers: {
        Authorization: `Bearer ${creds.access_token}`,
        'X-API-Version': '1',
      },
      responseType: 'text',
    },
  );

  const filename = `profiles_${Date.now()}.csv`;
  const filepath = path.join(process.cwd(), filename);
  fs.writeFileSync(filepath, response.data);

  spinner.succeed(chalk.green(`Exported to ${filepath}`));
}