/**
 * Field definitions for ~/.coa/config, transcribed from `coa describe config`
 * (CLI 7.41). Pure data + helpers, no `vscode` import.
 */

/** Coalesce SaaS access. Present on every profile, independent of the platform. */
const CLOUD_FIELDS = [
  {
    key: 'domain',
    label: 'Coalesce domain',
    placeholder: 'https://app.coalescesoftware.io',
    help: 'Your Coalesce tenant. Leave empty for the default.',
  },
  {
    key: 'token',
    label: 'Coalesce API key',
    secret: true,
    help: 'Refresh token. Required for cloud commands (plan, deploy, refresh) and for `coa serve`.',
  },
  {
    key: 'environmentID',
    label: 'Environment ID',
    placeholder: '12',
    help: 'Required for plan / deploy.',
  },
];

/**
 * A plausible redirect URI, shown only as the placeholder of an empty box.
 *
 * Left blank — the normal case — `coa` falls back to a loopback port of its own
 * choosing, so writing a value here would narrow what already works. It matters
 * only for a custom security integration, where it has to match the URI
 * registered in Snowflake exactly.
 */
const OAUTH_REDIRECT_EXAMPLE = 'http://localhost:8080';

const SNOWFLAKE_COMMON = [
  { key: 'snowflakeAccount', label: 'Account identifier', required: true, placeholder: 'xy12345' },
  { key: 'snowflakeUsername', label: 'Username', required: true },
  { key: 'snowflakeWarehouse', label: 'Warehouse', placeholder: 'COMPUTE_WH' },
  { key: 'snowflakeRole', label: 'Role', placeholder: 'SYSADMIN' },
];

const DATABRICKS_COMMON = [
  { key: 'databricksHost', label: 'Host URL', required: true, placeholder: 'https://dbc-xxxxxxxx.cloud.databricks.com' },
  { key: 'databricksPath', label: 'SQL warehouse path', required: true, placeholder: '/sql/1.0/warehouses/xxxxxxxx' },
];

const TDBC_ENDPOINT = [
  { key: 'platformHost', label: 'Host', required: true },
  { key: 'platformPort', label: 'Port' },
  { key: 'platformCatalog', label: 'Catalog / database' },
  { key: 'platformSchema', label: 'Schema' },
];

/**
 * The TDBC drivers `coa` registers (CLI 7.56), each with the auth methods its
 * driver accepts and per-field hints that override TDBC_ENDPOINT's bare labels.
 */
const TDBC_KINDS = {
  'tdbc-clickhouse': {
    label: 'ClickHouse',
    auths: ['user-password'],
    help:
      'Connects over the ClickHouse HTTP interface. For ClickHouse Cloud, copy the HTTPS endpoint from the '
      + 'service\'s Connect dialog; the default user is "default". The workspace\'s data.yml must say '
      + 'platformKind: tdbc-clickhouse.',
    hints: {
      platformHost: {
        placeholder: 'https://abc123.eu-west-1.aws.clickhouse.cloud',
        help: 'A URL (http:// or https://) or a bare host name. A bare host connects over HTTPS.',
      },
      platformPort: {
        placeholder: '8443',
        help: 'HTTP interface port. Empty means 8443 for HTTPS and 8123 for http://. Overrides a port in the host URL.',
      },
      platformCatalog: { label: 'Database', placeholder: 'default', help: 'ClickHouse has no separate schema level.' },
      platformSchema: { hidden: true },
      platformUsername: { placeholder: 'default' },
    },
  },
  'tdbc-fabric': {
    label: 'Microsoft Fabric',
    auths: ['service-principal'],
    help: 'Signs in as an Entra ID service principal. The workspace\'s data.yml must say platformKind: tdbc-fabric.',
    hints: {
      platformHost: { placeholder: 'xxxx.datawarehouse.fabric.microsoft.com', help: 'SQL connection string of the warehouse.' },
      platformCatalog: { label: 'Warehouse', required: true },
      platformSchema: { placeholder: 'dbo' },
    },
  },
};

const TDBC_PREFIX = 'tdbc-';
const isTdbcKind = (value) => typeof value === 'string' && /^tdbc-[a-z][a-z0-9]*$/.test(value);

/** platformKind -> auth types -> fields. Order here is the order in the form. */
const PLATFORMS = {
  Snowflake: {
    label: 'Snowflake',
    authKey: 'snowflakeAuthType',
    auths: {
      Basic: {
        label: 'Username / password',
        fields: [...SNOWFLAKE_COMMON, { key: 'snowflakePassword', label: 'Password', secret: true, required: true }],
      },
      KeyPair: {
        label: 'Key pair',
        fields: [
          ...SNOWFLAKE_COMMON,
          {
            key: 'snowflakeKeyPairKey',
            label: 'Private key',
            secret: true,
            required: true,
            placeholder: '~/.coa/rsa_key.p8',
            help: 'Path to a .p8 file, or the PEM body itself.',
          },
          { key: 'snowflakeKeyPairPass', label: 'Key passphrase', secret: true },
        ],
      },
      OAuth: {
        label: 'OAuth (browser sign-in)',
        // No stored credential: `coa auth warehouse login` caches the tokens.
        signIn: true,
        fields: [
          ...SNOWFLAKE_COMMON,
          // All three are optional and belong together: fill them in only for a
          // custom security integration. Empty means Snowflake's built-in OAuth,
          // which is what most setups want — hence placeholders, not defaults.
          {
            key: 'snowflakeOAuthClientID',
            label: 'Client ID',
            placeholder: 'optional',
            help: "For a custom security integration. Leave all three empty to use Snowflake's built-in OAuth.",
          },
          { key: 'snowflakeOAuthClientSecret', label: 'Client secret', secret: true, placeholder: 'optional' },
          {
            key: 'snowflakeOAuthRedirectUri',
            label: 'Redirect URI',
            placeholder: OAUTH_REDIRECT_EXAMPLE,
            help: 'Must match the URI registered on that integration. Empty lets `coa` pick a loopback port.',
          },
        ],
      },
    },
  },
  Databricks: {
    label: 'Databricks',
    authKey: 'databricksAuthType',
    auths: {
      Token: {
        label: 'Personal access token',
        fields: [...DATABRICKS_COMMON, { key: 'databricksToken', label: 'Access token', secret: true, required: true }],
      },
      OAuthM2M: {
        label: 'OAuth machine-to-machine',
        fields: [
          ...DATABRICKS_COMMON,
          { key: 'databricksClientID', label: 'Client ID', required: true },
          { key: 'databricksClientSecret', label: 'Client secret', secret: true, required: true },
        ],
      },
    },
  },
  /**
   * TDBC: `coa`'s generic warehouse driver layer. One set of `platform*` keys
   * serves every driver; `platformKind` itself names the driver (tdbc-clickhouse,
   * tdbc-fabric), so this entry is the only one whose stored platformKind is
   * not its own key — see TDBC_KINDS.
   */
  TDBC: {
    label: 'TDBC (ClickHouse, Fabric, …)',
    authKey: 'platformAuthType',
    auths: {
      'user-password': {
        label: 'Username / password',
        fields: [
          ...TDBC_ENDPOINT,
          { key: 'platformUsername', label: 'Username', required: true, placeholder: 'default' },
          { key: 'platformPassword', label: 'Password', secret: true, required: true },
        ],
      },
      'service-principal': {
        label: 'Service principal',
        fields: [
          ...TDBC_ENDPOINT,
          { key: 'platformClientID', label: 'Client ID', required: true },
          { key: 'platformClientSecret', label: 'Client secret', secret: true, required: true },
          { key: 'platformTenantID', label: 'Tenant ID', placeholder: 'optional' },
        ],
      },
    },
  },
  BigQuery: {
    label: 'BigQuery',
    authKey: 'bigQueryAuthType',
    auths: {
      ServiceAccount: {
        label: 'Service account',
        fields: [
          {
            key: 'bigQueryServiceAccountKey',
            label: 'Service account key',
            secret: true,
            required: true,
            placeholder: '/path/to/key.json',
            help: 'Path to the service account JSON key file.',
          },
        ],
      },
      ApplicationDefault: {
        label: 'Application default credentials',
        // No stored credential: Google's ADC chain finds one at run time.
        note:
          'Uses Google application default credentials: GOOGLE_APPLICATION_CREDENTIALS, then the file '
          + '`gcloud auth application-default login` writes, then the metadata server. Local commands only — '
          + 'cloud plan / deploy need a service account. Run `coa doctor` to see which credential it found.',
        fields: [
          {
            key: 'bigQueryCredentialsFile',
            label: 'Credentials file',
            placeholder: 'optional',
            help: 'A Google credentials JSON file to use instead of discovering one. Empty means the ADC chain above.',
          },
        ],
      },
    },
  },
};

const PLATFORM_NAMES = Object.keys(PLATFORMS);

/** Every key any platform can own — used to clear stale keys when the platform changes. */
const ALL_PLATFORM_KEYS = (() => {
  const keys = new Set(['platformKind']);
  for (const platform of Object.values(PLATFORMS)) {
    keys.add(platform.authKey);
    for (const auth of Object.values(platform.auths)) for (const f of auth.fields) keys.add(f.key);
  }
  return keys;
})();

const SECRET_KEYS = (() => {
  const keys = new Set(CLOUD_FIELDS.filter((f) => f.secret).map((f) => f.key));
  for (const platform of Object.values(PLATFORMS)) {
    for (const auth of Object.values(platform.auths)) {
      for (const f of auth.fields) if (f.secret) keys.add(f.key);
    }
  }
  return keys;
})();

function authTypesFor(platformKind) {
  return Object.keys(PLATFORMS[platformKind]?.auths || {});
}

/**
 * The fields for one platform + auth type. For TDBC, pass the driver kind
 * (tdbc-clickhouse) to get its labels, placeholders and hidden fields.
 */
function fieldsFor(platformKind, authType, tdbcKind) {
  const platform = PLATFORMS[platformKind];
  if (!platform) return [];
  const auth = platform.auths[authType] || platform.auths[authTypesFor(platformKind)[0]];
  if (!auth) return [];
  const hints = (platformKind === 'TDBC' && TDBC_KINDS[tdbcKind]?.hints) || {};
  return auth.fields.map((f) => (hints[f.key] ? { ...f, ...hints[f.key] } : f)).filter((f) => !f.hidden);
}

/** The auth types a TDBC driver accepts; every TDBC auth for a kind we do not know. */
function tdbcAuthsFor(tdbcKind) {
  return TDBC_KINDS[tdbcKind]?.auths || authTypesFor('TDBC');
}

/** The tdbc-* kind a profile names, or ClickHouse for a new / non-TDBC one. */
function tdbcKindOf(entries = {}) {
  return isTdbcKind(entries.platformKind) ? entries.platformKind : 'tdbc-clickhouse';
}

/** Display name for a profile's platform: "ClickHouse (TDBC)" rather than "TDBC". */
function platformLabelOf(entries = {}) {
  const kind = platformKindOf(entries);
  if (kind !== 'TDBC') return kind;
  const tdbc = tdbcKindOf(entries);
  return `${TDBC_KINDS[tdbc]?.label || tdbc.slice(TDBC_PREFIX.length)} (TDBC)`;
}

/**
 * `platformKind` is absent on Snowflake profiles written by older CLIs, so fall
 * back to sniffing which platform's keys are present.
 */
function platformKindOf(entries = {}) {
  if (entries.platformKind && PLATFORMS[entries.platformKind]) return entries.platformKind;
  if (isTdbcKind(entries.platformKind)) return 'TDBC';
  for (const name of PLATFORM_NAMES) {
    if (name === 'TDBC') continue; // its keys share the `platform` prefix with platformKind itself
    const prefix = name.charAt(0).toLowerCase() + name.slice(1); // snowflake / databricks / bigQuery
    if (Object.keys(entries).some((k) => k.startsWith(prefix))) return name;
  }
  return 'Snowflake';
}

/** Whether this auth type signs in through a browser instead of storing a credential. */
function usesSignIn(platformKind, authType) {
  return !!PLATFORMS[platformKind]?.auths?.[authType]?.signIn;
}

function authTypeOf(entries = {}, platformKind = platformKindOf(entries)) {
  const platform = PLATFORMS[platformKind];
  if (!platform) return undefined;
  const allowed = platformKind === 'TDBC' ? tdbcAuthsFor(tdbcKindOf(entries)) : authTypesFor(platformKind);
  const value = entries[platform.authKey];
  return value && allowed.includes(value) ? value : allowed[0];
}

module.exports = {
  CLOUD_FIELDS,
  PLATFORMS,
  PLATFORM_NAMES,
  ALL_PLATFORM_KEYS,
  SECRET_KEYS,
  OAUTH_REDIRECT_EXAMPLE,
  TDBC_KINDS,
  isTdbcKind,
  tdbcAuthsFor,
  tdbcKindOf,
  platformLabelOf,
  authTypesFor,
  fieldsFor,
  usesSignIn,
  platformKindOf,
  authTypeOf,
};
