// Events&I – Copyright (C) 2026 andeye Ltd. AGPL-3.0, see ../LICENSE.
// The opt-in sessions on the booking form and the manage panel. Sessions on their own are tick boxes; each named choice
// group is a set of radio buttons under its name, with "None, thanks", so nobody can pick more than one of it.
export interface Optin { id: string; label: string; starts_at: string; location: string | null; group?: string | null; available?: boolean }

function choice(type: 'checkbox' | 'radio', name: string, value: string, checked: boolean, text: string) {
	const label = document.createElement('label');
	label.className = 'choice';
	const input = document.createElement('input');
	input.type = type;
	input.name = name;
	input.value = value;
	input.checked = checked;
	input.dataset.optin = '1';
	label.replaceChildren(input, ` ${text}`);
	return label;
}

export function optinChoices(optins: Optin[], mine: string[], text: (o: Optin) => string): HTMLElement[] {
	const out: HTMLElement[] = [];
	const groups: string[] = [];
	for (const o of optins) {
		if (!o.group) { out.push(choice('checkbox', 'optins', o.id, mine.includes(o.id), text(o))); continue; }
		if (groups.includes(o.group)) continue;
		groups.push(o.group);
		const members = optins.filter((x) => x.group === o.group);
		// Radio buttons group by name, so each group gets its own; the server is sent the chosen ids, as for tick boxes.
		const name = `optins-group-${groups.length}`;
		const fs = document.createElement('fieldset');
		fs.className = 'choice-group';
		const legend = document.createElement('legend');
		legend.textContent = o.group;
		fs.append(legend, choice('radio', name, '', !members.some((m) => mine.includes(m.id)), 'None, thanks'), ...members.map((m) => choice('radio', name, m.id, mine.includes(m.id), text(m))));
		out.push(fs);
	}
	return out;
}

/** The ids of the ticked or chosen opt-in sessions. */
export const chosenOptins = (form: HTMLFormElement) => [...form.querySelectorAll<HTMLInputElement>('input[data-optin]:checked')].map((i) => i.value).filter(Boolean);

/** Not joining any opt-in session: tick boxes cleared, and "None, thanks" chosen in each group. */
export const clearOptins = (box: ParentNode) => box.querySelectorAll<HTMLInputElement>('input[data-optin]').forEach((el) => (el.checked = el.type === 'radio' && !el.value));

/** What "just the opt-in sessions" offers: each group once, by its name. */
export const extrasNames = (optins: Optin[]) => [...new Set(optins.map((o) => o.group ?? o.label))];
