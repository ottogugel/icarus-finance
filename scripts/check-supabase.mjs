const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_PUBLISHABLE_KEY;

if (!url || !key) {
  console.error('Configure a URL e a chave pública do Supabase.');
  process.exit(1);
}

try {
  const response = await fetch(`${url.replace(/\/$/, '')}/rest/v1/rpc/check_availability`, {
    method: 'POST',
    headers: { apikey: key, 'Content-Type': 'application/json' },
    body: '{}',
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const timestamp = await response.json();
  if (typeof timestamp !== 'string' || Number.isNaN(Date.parse(timestamp))) {
    throw new Error('Resposta de disponibilidade inválida');
  }
  console.log('Consulta concluída. Supabase respondeu sem acessar dados pessoais.');
} catch (error) {
  console.error('Falha na consulta diária:', error instanceof Error ? error.message : 'Erro desconhecido');
  process.exit(1);
}