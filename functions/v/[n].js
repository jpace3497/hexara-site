// go.hexara.net/v/5085550100: what Twilio asks when somebody calls one of the numbers back. It rings that phone.
// The number comes out of the address, so there's never one in here. Whoever's Twilio is asking pays for the call.
export function onRequest({ params }) {
  const n = /^[2-9]\d{2}[2-9]\d{6}$/.test(params.n) ? params.n : '';
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<Response>${n ? `<Dial timeout="30"><Number>+1${n}</Number></Dial>` : '<Reject/>'}</Response>\n`, { headers: { 'content-type': 'text/xml; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
}
