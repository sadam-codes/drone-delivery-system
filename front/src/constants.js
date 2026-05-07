export const DELIVERY_STATUSES = [
  { value: 'pending', label: 'Pending' },
  { value: 'assigned', label: 'Assigned' },
  { value: 'in_transit', label: 'In transit' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
]

/** Fleet catalog — use these IDs when creating a delivery (matches backend `droneId`). */
export const DRONE_FLEET = [
  {
    id: 'DRN-ALPHA-01',
    model: 'SkySwift X200',
    maxPayloadKg: 2.5,
    batteryMinutes: 42,
    status: 'available',
  },
  {
    id: 'DRN-BRAVO-02',
    model: 'AeroCourier Lite',
    maxPayloadKg: 5,
    batteryMinutes: 38,
    status: 'available',
  },
  {
    id: 'DRN-CHARLIE-03',
    model: 'HexLift Pro',
    maxPayloadKg: 8,
    batteryMinutes: 55,
    status: 'maintenance',
  },
  {
    id: 'DRN-DELTA-04',
    model: 'SkySwift X200',
    maxPayloadKg: 2.5,
    batteryMinutes: 48,
    status: 'available',
  },
  {
    id: 'DRN-ECHO-05',
    model: 'WindRunner Mini',
    maxPayloadKg: 1.2,
    batteryMinutes: 35,
    status: 'available',
  },
]
