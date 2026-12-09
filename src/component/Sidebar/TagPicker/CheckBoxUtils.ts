export function onLeftClickState(state: TagPickerCheckboxState): TagPickerCheckboxState {
	if (state === 'selected') {
		return 'unselected';
	} else {
		return 'selected';
	}
}

export function onRightClickState(state: TagPickerCheckboxState): TagPickerCheckboxState {
	if (state === 'exclude') {
		return 'unselected';
	} else {
		return 'exclude';
	}
}
