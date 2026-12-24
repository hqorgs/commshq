import { escapeHtml } from './layout'

/**
 * Every campaign email carries a way out: a link in the body and the
 * List-Unsubscribe headers (RFC 8058) that put an Unsubscribe button in the
 * mail client itself. Gmail and Yahoo require the headers from bulk senders,
 * and a list without them gets marked as spam instead of left.
 *
 * It also says where its sender is, which the CAN-SPAM Act and CASL require
 * of marketing email.
 *
 * `{{unsubscribe_url}}` and `{{mailing_address}}` in the template place them;
 * whichever is not placed goes in a footer.
 */
export function withUnsubscribe(html: string, text: string, unsubscribeUrl: string, mailingAddress: string | null = null): { html: string, text: string, headers: Record<string, string> } {
  // A fresh pattern per use: a shared /g regex carries lastIndex between calls.
  const linkPlace = () => /\{\{\s*unsubscribe_url\s*\}\}/g
  const addressPlace = () => /\{\{\s*mailing_address\s*\}\}/g
  const address = mailingAddress?.trim() ?? ''
  const safeUrl = unsubscribeUrl.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
  const safeAddress = address.split('\n').map(line => escapeHtml(line)).join('<br>')

  const htmlFooter = [
    linkPlace().test(html) ? '' : `Not for you any more? <a href="${safeUrl}">Unsubscribe</a>.`,
    !address || addressPlace().test(html) ? '' : safeAddress,
  ].filter(Boolean)
  const textFooter = [
    linkPlace().test(text) ? '' : `Unsubscribe: ${unsubscribeUrl}`,
    !address || addressPlace().test(text) ? '' : address,
  ].filter(Boolean)

  // Replaced by a function, so a `$` in an address is only a dollar sign.
  const place = (body: string, url: string, where: string) => body.replace(linkPlace(), () => url).replace(addressPlace(), () => where)
  return {
    html: `${place(html, safeUrl, safeAddress)}${htmlFooter.length > 0 ? `<p style="font-size:12px;color:#777;margin-top:32px">${htmlFooter.join('<br><br>')}</p>` : ''}`,
    text: `${place(text, unsubscribeUrl, address)}${textFooter.length > 0 ? `\n\n--\n${textFooter.join('\n\n')}` : ''}`,
    headers: {
      'List-Unsubscribe': `<${unsubscribeUrl}>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    },
  }
}
