-- CRM support permission proposal. Requires Admin & Identity and affected-owner
-- review before merge. This forward data migration preserves existing grants.
INSERT INTO "permission" ("id") VALUES
    ('tickets:read'),
    ('tickets:write'),
    ('tickets:reply')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "role_permission" ("roleId", "permissionId") VALUES
    ('support_agent', 'tickets:read'),
    ('support_agent', 'tickets:write'),
    ('support_agent', 'tickets:reply')
ON CONFLICT ("roleId", "permissionId") DO NOTHING;
