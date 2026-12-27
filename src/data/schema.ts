/** MicroHub's SQLite tables, generated from server/src/db/database.js (structure only, no data). */
export interface SchemaColumn {
  name: string;
  type: 'TEXT' | 'INTEGER' | 'REAL';
  pk?: boolean;
  unique?: boolean;
  ref?: TableName;
}

export type TableName = 'users' | 'warehouses' | 'bookings';

export const SCHEMA_TABLES: { name: TableName; columns: SchemaColumn[] }[] = [
  {
    name: 'users',
    columns: [
      { name: 'id', type: 'INTEGER', pk: true },
      { name: 'name', type: 'TEXT' },
      { name: 'email', type: 'TEXT', unique: true },
      { name: 'password_hash', type: 'TEXT' },
      { name: 'role', type: 'TEXT' },
      { name: 'phone', type: 'TEXT' },
      { name: 'company_name', type: 'TEXT' },
      { name: 'gst_number', type: 'TEXT' },
      { name: 'city', type: 'TEXT' },
      { name: 'business_type', type: 'TEXT' },
      { name: 'is_verified', type: 'INTEGER' },
      { name: 'verification_notes', type: 'TEXT' },
      { name: 'created_at', type: 'TEXT' },
    ],
  },
  {
    name: 'warehouses',
    columns: [
      { name: 'id', type: 'INTEGER', pk: true },
      { name: 'owner_id', type: 'INTEGER', ref: 'users' },
      { name: 'store_code', type: 'TEXT', unique: true },
      { name: 'name', type: 'TEXT' },
      { name: 'store_type', type: 'TEXT' },
      { name: 'description', type: 'TEXT' },
      { name: 'address', type: 'TEXT' },
      { name: 'locality', type: 'TEXT' },
      { name: 'city', type: 'TEXT' },
      { name: 'state', type: 'TEXT' },
      { name: 'pincode', type: 'TEXT' },
      { name: 'latitude', type: 'REAL' },
      { name: 'longitude', type: 'REAL' },
      { name: 'total_sqft', type: 'INTEGER' },
      { name: 'available_sqft', type: 'INTEGER' },
      { name: 'total_units', type: 'INTEGER' },
      { name: 'available_units', type: 'INTEGER' },
      { name: 'storage_type', type: 'TEXT' },
      { name: 'price_daily', type: 'REAL' },
      { name: 'price_weekly', type: 'REAL' },
      { name: 'price_monthly', type: 'REAL' },
      { name: 'access_hours', type: 'TEXT' },
      { name: 'amenities', type: 'TEXT' },
      { name: 'photos', type: 'TEXT' },
      { name: 'availability_status', type: 'TEXT' },
      { name: 'verification_status', type: 'TEXT' },
      { name: 'verification_notes', type: 'TEXT' },
      { name: 'avg_delivery_reduction_pct', type: 'INTEGER' },
      { name: 'created_at', type: 'TEXT' },
      { name: 'updated_at', type: 'TEXT' },
    ],
  },
  {
    name: 'bookings',
    columns: [
      { name: 'id', type: 'INTEGER', pk: true },
      { name: 'booking_code', type: 'TEXT', unique: true },
      { name: 'warehouse_id', type: 'INTEGER', ref: 'warehouses' },
      { name: 'business_id', type: 'INTEGER', ref: 'users' },
      { name: 'owner_id', type: 'INTEGER', ref: 'users' },
      { name: 'pricing_plan', type: 'TEXT' },
      { name: 'start_date', type: 'TEXT' },
      { name: 'end_date', type: 'TEXT' },
      { name: 'duration_days', type: 'INTEGER' },
      { name: 'requested_sqft', type: 'INTEGER' },
      { name: 'requested_units', type: 'INTEGER' },
      { name: 'goods_category', type: 'TEXT' },
      { name: 'total_amount', type: 'REAL' },
      { name: 'status', type: 'TEXT' },
      { name: 'payment_status', type: 'TEXT' },
      { name: 'business_notes', type: 'TEXT' },
      { name: 'owner_notes', type: 'TEXT' },
      { name: 'dispute_status', type: 'TEXT' },
      { name: 'dispute_reason', type: 'TEXT' },
      { name: 'dispute_resolution', type: 'TEXT' },
      { name: 'created_at', type: 'TEXT' },
      { name: 'updated_at', type: 'TEXT' },
    ],
  },
];
