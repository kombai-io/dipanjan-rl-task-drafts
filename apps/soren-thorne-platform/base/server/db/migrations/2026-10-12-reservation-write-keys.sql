CREATE UNIQUE INDEX audit_reservation_created_once ON audit_log (entity_id)
WHERE
  entity = 'reservation'
  AND action = 'reserve';
