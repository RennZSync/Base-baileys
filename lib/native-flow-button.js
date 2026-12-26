import * as baileys from '@rennzsync/baileys'

function localButton(button) {
  const { type, text, title, url, code, id, sections } = button || {}
  if (type === 'single_select') return { name: 'single_select', buttonParamsJson: JSON.stringify({ title: title || text || 'Menu', sections: sections || [] }) }
  if (type === 'cta_url') return { name: 'cta_url', buttonParamsJson: JSON.stringify({ display_text: text || title || 'Buka', url, merchant_url: url }) }
  if (type === 'cta_copy') return { name: 'cta_copy', buttonParamsJson: JSON.stringify({ display_text: text || title || 'Copy', copy_code: code }) }
  if (type === 'quick_reply') return { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: text || title || 'Pilih', id }) }
  return { name: type, buttonParamsJson: JSON.stringify(button || {}) }
}

export const buildTypedNativeFlowButton = typeof baileys.buildTypedNativeFlowButton === 'function' ? baileys.buildTypedNativeFlowButton : localButton

export const nativeFlowAdditionalNodes = typeof baileys.buildTypedNativeFlowButton === 'function' ? undefined : [
  {
    tag: 'biz',
    attrs: {},
    content: [
      {
        tag: 'interactive',
        attrs: { type: 'native_flow', v: '1' },
        content: [{ tag: 'native_flow', attrs: { v: '9', name: 'mixed' } }]
      }
    ]
  }
]
