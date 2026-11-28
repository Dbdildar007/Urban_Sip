import React from 'react';
import {Text} from 'react-native';
import {fireEvent, render, screen} from '@testing-library/react-native';
import {AppText} from '../../src/components/glass/AppText';
import {GlassButton} from '../../src/components/glass/GlassButton';
import {GlassPill} from '../../src/components/glass/GlassPill';
import {GlassSurface} from '../../src/components/glass/GlassSurface';
import {QuantityStepper} from '../../src/components/glass/QuantityStepper';
import {Icon} from '../../src/components/icons/Icon';

describe('glass components', () => {
  it('GlassSurface renders children in both variants', async () => {
    await render(
      <>
        <GlassSurface testID="l">
          <Text>light</Text>
        </GlassSurface>
        <GlassSurface testID="d" variant="dark">
          <Text>dark</Text>
        </GlassSurface>
      </>,
    );
    expect(screen.getByText('light')).toBeTruthy();
    expect(screen.getByText('dark')).toBeTruthy();
  });

  it('GlassPill shows label, icon and dot', async () => {
    await render(<GlassPill label="30-Min Delivery" icon="bolt" dot />);
    expect(screen.getByText('30-Min Delivery')).toBeTruthy();
  });

  it('GlassButton fires onPress and respects disabled/loading', async () => {
    const onPress = jest.fn();
    await render(
      <GlassButton
        testID="btn"
        label="Go"
        onPress={onPress}
        icon="phone"
        trailingIcon="arrow-right"
      />,
    );
    await fireEvent.press(screen.getByTestId('btn'));
    expect(onPress).toHaveBeenCalledTimes(1);
    await screen.unmount();

    const onPress2 = jest.fn();
    await render(
      <GlassButton testID="btn2" label="Go" onPress={onPress2} disabled variant="ghost" />,
    );
    await fireEvent.press(screen.getByTestId('btn2'));
    expect(onPress2).not.toHaveBeenCalled();
  });

  it('GlassButton hides label while loading', async () => {
    await render(<GlassButton label="Go" onPress={jest.fn()} loading />);
    expect(screen.queryByText('Go')).toBeNull();
  });

  it('QuantityStepper increments, decrements and respects bounds', async () => {
    const inc = jest.fn();
    const dec = jest.fn();
    await render(<QuantityStepper value={1} onIncrement={inc} onDecrement={dec} min={1} max={2} />);
    await fireEvent.press(screen.getByTestId('quantity-stepper-inc'));
    await fireEvent.press(screen.getByTestId('quantity-stepper-dec'));
    expect(inc).toHaveBeenCalledTimes(1);
    expect(dec).not.toHaveBeenCalled();
    expect(screen.getByTestId('quantity-stepper-value').props.children).toBe(1);
  });

  it('AppText applies brand font and Icon renders', async () => {
    await render(
      <>
        <AppText testID="t">hi</AppText>
        <Icon name="martini" testID="i" />
      </>,
    );
    expect(screen.getByTestId('t')).toBeTruthy();
    expect(screen.getByTestId('i', {includeHiddenElements: true})).toBeTruthy();
  });
});
