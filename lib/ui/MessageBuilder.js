// Lapisan kompatibilitas.
// Plugin lama mengimpor "../../lib/ui/MessageBuilder.js" (AIRich, Button, Carousel, Toolkit, Typenames).
// Sejak @rennzsync/baileys v10.10.x semuanya sudah diekspor langsung oleh paket baileys.
// File ini hanya meneruskan, supaya plugin lama tetap jalan tanpa diubah jalur impornya.

export {
	Button,
	ButtonV2,
	Carousel,
	AIRich,
	Toolkit,
	MessageBuilder,
	MB,
	VERSION as MESSAGE_BUILDER_VERSION,
} from '@rennzsync/baileys';

// Typenames: dulu ada di MessageBuilder versi lama, sekarang tidak diekspor lagi.
// Nilai yang dipakai plugin diganti dengan typename yang berlaku (lihat catatan CHANGELOG).
export const Typenames = {
	BOT_PROGESS_STATUS: 'GenAIBotProgressStatusPrimitive',
	BOT_PROGRESS_STATUS: 'GenAIBotProgressStatusPrimitive',
	UNIFIED_RESPONSE: 'GenAIUnifiedResponseSection',
	SINGLE_LAYOUT: 'GenAISingleLayoutViewModel',
	HTML_PRIMITIVE: 'GenAIaeacdswHtmlPrimitive',
	HTML_PRIMITIVE_V2: 'GenAIaeacdsnwHtmlPrimitive',
	MARKDOWN_TEXT: 'GenAIMarkdownTextUXPrimitive',
	COMPACT_ENTITY: 'GenAICompactEntityPrimitive',
	NIXEL_BUTTON_SHEETS: 'FOAIDNixelButtonSheets',
};

export default null;
