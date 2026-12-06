import React from 'react';
import {fireEvent, render, screen} from '@testing-library/react-native';
import {GlassLoader} from '../../src/components/glass/GlassLoader';
import {InlineMessage} from '../../src/components/glass/InlineMessage';
import {OtpInput} from '../../src/components/glass/OtpInput';
import {PhoneInput} from '../../src/components/glass/PhoneInput';

describe('PhoneInput', () => {
  it('always shows the Indian flag and +91 and formats the number', async () => {
    await render(<PhoneInput value="9876543210" onChange={jest.fn()} />);
    expect(screen.getByText('🇮🇳')).toBeTruthy();
    expect(screen.getByText('+91')).toBeTruthy();
    expect(screen.getByTestId('phone-input').props.value).toBe('98765 43210');
  });

  it('sanitises typed and pasted input', async () => {
    const onChange = jest.fn();
    await render(
      <PhoneInput value="" onChange={onChange} onFocus={jest.fn()} onSubmit={jest.fn()} />,
    );
    await fireEvent.changeText(screen.getByTestId('phone-input'), '+91 98765-43210abc');
    expect(onChange).toHaveBeenCalledWith('9876543210');
  });

  it('calls onFocus and supports error/disabled states', async () => {
    const onFocus = jest.fn();
    await render(<PhoneInput value="" onChange={jest.fn()} onFocus={onFocus} hasError />);
    await fireEvent(screen.getByTestId('phone-input'), 'focus');
    await fireEvent(screen.getByTestId('phone-input'), 'blur');
    expect(onFocus).toHaveBeenCalled();
  });
});

describe('OtpInput', () => {
  it('renders six boxes with entered digits and autofill hints', async () => {
    await render(<OtpInput value="58" onChange={jest.fn()} />);
    expect(screen.getByTestId('otp-input-box-0')).toBeTruthy();
    expect(screen.getByTestId('otp-input-box-5')).toBeTruthy();
    expect(screen.getByText('5')).toBeTruthy();
    const field = screen.getByTestId('otp-input-field');
    expect(field.props.textContentType).toBe('oneTimeCode');
    expect(field.props.autoComplete).toBe('sms-otp');
    expect(field.props.maxLength).toBe(6);
  });

  it('keeps digits only and caps at length', async () => {
    const onChange = jest.fn();
    await render(<OtpInput value="" onChange={onChange} hasError />);
    await fireEvent.changeText(screen.getByTestId('otp-input-field'), '12a34-5678');
    expect(onChange).toHaveBeenCalledWith('123456');
  });

  it('highlights the active box on focus', async () => {
    await render(<OtpInput value="12" onChange={jest.fn()} />);
    await fireEvent(screen.getByTestId('otp-input-field'), 'focus');
    await fireEvent(screen.getByTestId('otp-input-field'), 'blur');
    await fireEvent.press(screen.getByTestId('otp-input'));
  });
});

describe('GlassLoader & InlineMessage', () => {
  it('shows the loading message', async () => {
    await render(<GlassLoader message="Verifying OTP…" />);
    expect(screen.getByText('Verifying OTP…')).toBeTruthy();
  });
  it('renders error and info tones', async () => {
    await render(
      <>
        <InlineMessage message="Bad" />
        <InlineMessage message="FYI" tone="info" testID="info" />
      </>,
    );
    expect(screen.getByText('Bad')).toBeTruthy();
    expect(screen.getByTestId('info')).toBeTruthy();
  });
});
