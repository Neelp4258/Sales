<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search' | 'date';
		name?: string;
		id?: string;
		value?: string | number;
		placeholder?: string;
		label?: string;
		hint?: string;
		error?: string;
		required?: boolean;
		disabled?: boolean;
		readonly?: boolean;
		autofocus?: boolean;
		autocomplete?: string;
		min?: number | string;
		max?: number | string;
		step?: number | string;
		minlength?: number;
		maxlength?: number;
		pattern?: string;
		inputmode?: 'none' | 'text' | 'decimal' | 'numeric' | 'tel' | 'search' | 'email' | 'url';
		oninput?: (e: Event) => void;
		onchange?: (e: Event) => void;
		onblur?: (e: FocusEvent) => void;
		onfocus?: (e: FocusEvent) => void;
		prefix?: Snippet;
		suffix?: Snippet;
	}

	let {
		type = 'text',
		name,
		id,
		value = $bindable(''),
		placeholder,
		label,
		hint,
		error,
		required = false,
		disabled = false,
		readonly = false,
		autofocus = false,
		autocomplete,
		min,
		max,
		step,
		minlength,
		maxlength,
		pattern,
		inputmode,
		oninput,
		onchange,
		onblur,
		onfocus,
		prefix,
		suffix
	}: Props = $props();

	const inputId = id || name || `input-${Math.random().toString(36).substring(2, 9)}`;
</script>

<div class="form-group">
	{#if label}
		<label for={inputId} class="form-label" class:form-required={required}>
			{label}
		</label>
	{/if}

	<div class="input-wrapper" class:has-prefix={prefix} class:has-suffix={suffix}>
		{#if prefix}
			<span class="input-prefix">
				{@render prefix()}
			</span>
		{/if}

		<input
			{type}
			{name}
			id={inputId}
			bind:value
			{placeholder}
			{required}
			{disabled}
			{readonly}
			{autofocus}
			{autocomplete}
			{min}
			{max}
			{step}
			{minlength}
			{maxlength}
			{pattern}
			{inputmode}
			{oninput}
			{onchange}
			{onblur}
			{onfocus}
			class="form-input"
			class:is-error={error}
			aria-invalid={error ? 'true' : undefined}
			aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
		/>

		{#if suffix}
			<span class="input-suffix">
				{@render suffix()}
			</span>
		{/if}
	</div>

	{#if error}
		<p id="{inputId}-error" class="form-error">{error}</p>
	{:else if hint}
		<p id="{inputId}-hint" class="form-hint">{hint}</p>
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

	.input-wrapper {
		display: flex;
		position: relative;
	}

	.form-input {
		width: 100%;
		min-height: var(--touch-target);
		padding: var(--space-sm) var(--space-md);
		font-size: var(--font-size-base);
		font-family: inherit;
		background: white;
		border: 1px solid var(--gray-300);
		border-radius: var(--radius-md);
		transition: border-color 0.15s ease, box-shadow 0.15s ease;
		-webkit-appearance: none;
		appearance: none;
	}

	.has-prefix .form-input {
		border-top-left-radius: 0;
		border-bottom-left-radius: 0;
	}

	.has-suffix .form-input {
		border-top-right-radius: 0;
		border-bottom-right-radius: 0;
	}

	.form-input:focus {
		outline: none;
		border-color: var(--primary-500);
		box-shadow: 0 0 0 3px var(--primary-100);
	}

	.form-input:disabled {
		background: var(--gray-100);
		color: var(--gray-500);
		cursor: not-allowed;
	}

	.form-input.is-error {
		border-color: var(--danger-500);
	}

	.form-input.is-error:focus {
		box-shadow: 0 0 0 3px var(--danger-100);
	}

	.form-input::placeholder {
		color: var(--gray-400);
	}

	.input-prefix,
	.input-suffix {
		display: flex;
		align-items: center;
		padding: 0 var(--space-md);
		background: var(--gray-100);
		border: 1px solid var(--gray-300);
		font-size: var(--font-size-sm);
		color: var(--gray-600);
		white-space: nowrap;
	}

	.input-prefix {
		border-right: none;
		border-radius: var(--radius-md) 0 0 var(--radius-md);
	}

	.input-suffix {
		border-left: none;
		border-radius: 0 var(--radius-md) var(--radius-md) 0;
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
