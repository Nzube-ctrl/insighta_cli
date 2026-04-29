import Table from 'cli-table3';

export function printProfilesTable(profiles: any[]): void {
  if (!profiles.length) {
    console.log('No profiles found.');
    return;
  }

  const table = new Table({
    head: ['ID', 'Name', 'Gender', 'Age', 'Age Group', 'Country'],
    colWidths: [12, 20, 10, 6, 12, 20],
    style: { head: ['cyan'] },
  });

  profiles.forEach((p) => {
    table.push([
      p.id?.slice(0, 8) + '...',
      p.name,
      p.gender,
      p.age,
      p.age_group,
      p.country_name,
    ]);
  });

  console.log(table.toString());
}

export function printPagination(data: any): void {
  console.log(
    `\nPage ${data.page} of ${data.total_pages} — ${data.total} total profiles`,
  );
}

export function printProfile(p: any): void {
  const table = new Table({ style: { head: ['cyan'] } });
  table.push(
    { ID: p.id },
    { Name: p.name },
    { Gender: p.gender },
    { 'Gender Probability': p.gender_probability },
    { Age: p.age },
    { 'Age Group': p.age_group },
    { Country: p.country_name },
    { 'Country Code': p.country_id },
    { 'Country Probability': p.country_probability },
    { 'Created At': new Date(p.created_at).toLocaleString() },
  );
  console.log(table.toString());
}