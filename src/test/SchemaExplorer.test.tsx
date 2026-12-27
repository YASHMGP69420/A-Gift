import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SchemaExplorer } from '../components/sections/SchemaExplorer';
import { SCHEMA_TABLES } from '../data/schema';

describe('SchemaExplorer', () => {
  afterEach(cleanup);

  it('highlights both ends of the chosen relation', () => {
    const { container } = render(<SchemaExplorer />);
    fireEvent.click(screen.getByRole('button', { name: /bookings\.warehouse_id/ }));
    const active = [...container.querySelectorAll('[data-active]')].map((el) =>
      el.getAttribute('data-col'),
    );
    expect(active).toEqual(['warehouses.id', 'bookings.warehouse_id']);
  });

  it('can reveal every column', () => {
    const { container } = render(<SchemaExplorer />);
    fireEvent.click(screen.getByRole('button', { name: 'Show all columns' }));
    const total = SCHEMA_TABLES.reduce((n, t) => n + t.columns.length, 0);
    expect(container.querySelectorAll('[data-col]')).toHaveLength(total);
  });
});
