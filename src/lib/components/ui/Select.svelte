<script lang="ts">
	interface Option {
		value: string | number;
		label: string;
		disabled?: boolean;
	}

	interface Props {
		name?: string;
		id?: string;
		value?: string | number;
		options: Option[];
		placeholder?: string;
		label?: string;
		hint?: string;
		error?: string;
		required?: boolean;
		disabled?: boolean;
		onchange?: (e: Event) => void;
	}

	let {
		name,
		id,
		value = $bindable(''),
		options,
		placeholder = 'Select an option',
		label,
		hint,
		error,
		required = false,
		disabled = false,
		onchange
	}: Props = $props();

	const selectId = id || name || `select-${Math.random().toString(36).substring(2, 9)}`;
</script>

<div class="form-group">
	{#if label}
		<label for={selectId} class="form-label" class:form-required={required}>
			{label}
		</label>
	{/if}

	<select
		{name}
		id={selectId}
		bind:value
		{required}
		{disabled}
		{onchange}
		class="form-select"
		class:is-error={error}
		class:is-placeholder={!value}
		aria-invalid={error ? 'true' : undefined}
		aria-describedby={error ? `${selectId}-error` : hint ? `${selectId}-hint` : undefined}
	>
		{#if placeholder}
			<option value="" disabled>{placeholder}</option>
		{/if}
		{#each options as option}
			<option value={option.value} disabled={option.disabled}>
				{option.label}
			</option>
		{/each}
	</select>

	{#if error}
		<p id="{selectId}-error" class="form-error">{error}</p>
	{:else if hint}
		<p id="{selectId}-hint" class="form-hint">{hint}</p>
	{/if}
</div>

<style>
	.form-group {
		margin-bottom: var(--space-md);
	}

	.form-label {
		display: block;
		margin-bottom: var(--space-xs);
		font-size: var(--font-size-sm);
		font-weight: 500;
		color: var(--gray-700);
	}

	.form-required::after {
		content: ' *';
		color: var(--danger-500);
	}

	.form-select {
		width: 100%;
		min-height: var(--touch-target);
		padding: var(--space-sm) var(--space-md);
		padding-right: 2.5rem;
		font-size: var(--font-size-base);
		font-family: inherit;
		background: white;
		background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
		background-position: right var(--space-sm) center;
		background-repeat: no-repeat;
		background-size: 1.5em 1.5em;
		border: 1px solid var(--gray-300);
		border-radius: var(--radius-md);
		cursor: pointer;
		transition: border-color 0.15s ease, box-shadow 0.15s ease;
		-webkit-appearance: none;
		appearance: none;
	}

	.form-select:focus {
		outline: none;
		border-color: var(--primary-500);
		box-shadow: 0 0 0 3px var(--primary-100);
	}

	.form-select:disabled {
		background-color: var(--gray-100);
		color: var(--gray-500);
		cursor: not-allowed;
	}

	.form-select.is-error {
		border-color: var(--danger-500);
	}

	.form-select.is-error:focus {
		box-shadow: 0 0 0 3px var(--danger-100);
	}

	.form-select.is-placeholder {
		color: var(--gray-400);
	}

	.form-error {
		margin-top: var(--space-xs);
		font-size: var(--font-size-sm);
		color: var(--danger-600);
	}

	.form-hint {
		margin-top: var(--space-xs);
		font-size: var(--font-size-sm);
		color: var(--gray-500);
	}
</style>
