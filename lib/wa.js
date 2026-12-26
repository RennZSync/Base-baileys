import * as baileys from '@rennzsync/baileys'
import { Button, AIRich } from './ui/MessageBuilder.js'

const need = name => {
    if (typeof baileys[name] !== 'function') throw new Error(`${name} tidak ada di @rennzsync/baileys terpasang, update lib lalu restart bot`)
    return baileys[name]
}

export const wa = {
    newsletterText: (conn, jid, text, options) => conn.sendNewsletterText ? conn.sendNewsletterText(jid, text, options) : need('sendNewsletterText')(conn, jid, text, options),
    newsletterMedia: (conn, jid, media, caption, options) => conn.sendNewsletterMedia ? conn.sendNewsletterMedia(jid, media, caption, options) : need('sendNewsletterMedia')(conn, jid, media, caption, options),
    newsletterMessage: (conn, jid, content, options) => conn.sendNewsletterMessage ? conn.sendNewsletterMessage(jid, content, options) : need('sendNewsletterMessage')(conn, jid, content, options),
    newsletterFetch: (conn, jid, count = 20) => conn.newsletterFetchMessages(jid, count),
    newsletterViewed: (conn, jid, serverIds) => conn.newsletterMarkViewed(jid, serverIds),
    soundSticker: (conn, jid, input) => need('sendSoundSticker')(conn, jid, input),
    gifSticker: (conn, jid, gif, options) => need('sendGifAsSticker')(conn, jid, gif, options),
    mediaSticker: (media, options) => need('mediaToWebpSticker')(media, options),
    bulkFavorite: (conn, stickers, options) => need('bulkFavoriteStickers')(conn, stickers, options),
    locationRequest: (conn, jid, options) => need('sendLocationRequest')(conn, jid, options),
    schedule: (conn, jid, content, options) => need('scheduleMessage')(conn, jid, content, options),
    unschedule: id => need('unscheduleMessage')(id),
    scheduled: () => need('listScheduledMessages')(),
    usernameKey: key => need('validateUsernameKey')(key),
    theme2027: name => need('resolveChatTheme2027Preset')(name),
    themes2027: () => baileys.CHAT_THEME_2027_PRESETS || {},
    button: conn => new Button(conn),
    rich: conn => new AIRich(conn),
    a2ui: () => baileys.A2UI,
    accountStatus: conn => conn.getAccountStatus(),
    gap: () => baileys.WA_GAP_FEATURES || baileys.getWaGapFeatures?.() || []
}

export function attachWa(conn) {
    if (!conn || conn.wa) return conn
    conn.wa = wa
    if (!conn.sendNewsletterText && baileys.sendNewsletterText) conn.sendNewsletterText = (jid, text, options) => baileys.sendNewsletterText(conn, jid, text, options)
    if (!conn.sendNewsletterMedia && baileys.sendNewsletterMedia) conn.sendNewsletterMedia = (jid, media, caption, options) => baileys.sendNewsletterMedia(conn, jid, media, caption, options)
    if (!conn.sendNewsletterMessage && baileys.sendNewsletterMessage) conn.sendNewsletterMessage = (jid, content, options) => baileys.sendNewsletterMessage(conn, jid, content, options)
    return conn
}

export default wa
