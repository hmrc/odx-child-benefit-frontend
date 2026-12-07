import { act, fireEvent, render } from '@testing-library/react';
import ScrollableTableRegion from './ScrollableTableRegion';

let resizeCallback: ResizeObserverCallback;

beforeEach(() => {
  class MockResizeObserver {
    constructor(callback: ResizeObserverCallback) {
      resizeCallback = callback;
    }

    observe = jest.fn();
    disconnect = jest.fn();
  }

  global.ResizeObserver = MockResizeObserver as any;
});

function setScrollableDimensions(container: HTMLElement, clientWidth = 100, scrollWidth = 300) {
  const content = container.querySelector('.scrollable-table-region__content') as HTMLDivElement;

  Object.defineProperties(content, {
    clientWidth: { configurable: true, value: clientWidth },
    scrollWidth: { configurable: true, value: scrollWidth },
    scrollLeft: { configurable: true, writable: true, value: 80 }
  });

  act(() => {
    resizeCallback([], {} as ResizeObserver);
  });

  return content;
}

describe('ScrollableTableRegion', () => {
  it('is focusable and labelled by the table caption', async () => {
    const { container, findByRole, getByText } = render(
      <ScrollableTableRegion>
        <table>
          <caption>Charge history</caption>
        </table>
      </ScrollableTableRegion>
    );

    const content = setScrollableDimensions(container);

    const region = await findByRole('region', {
      name: 'Charge history'
    });

    const caption = getByText('Charge history');

    expect(region).toHaveAttribute('tabindex', '0');
    expect(region).toHaveAttribute('aria-labelledby', caption.id);
    expect(caption.id).toBeTruthy();
    expect(content).toHaveClass('scrollable-table-region__content');
    expect(region.parentElement).toHaveClass('scrollable-table-region');
  });

  it('is not focusable when horizontal scrolling is not required', () => {
    const { container, queryByRole } = render(
      <ScrollableTableRegion>
        <table>
          <caption>Charge history</caption>
        </table>
      </ScrollableTableRegion>
    );
    const content = setScrollableDimensions(container, 300, 300);

    expect(queryByRole('region')).not.toBeInTheDocument();
    expect(content).not.toHaveAttribute('tabindex');
    expect(content).not.toHaveAttribute('aria-labelledby');
  });

  it('assigns unique caption IDs when multiple tables have the same caption', () => {
    const { getAllByRole } = render(
      <>
        <ScrollableTableRegion>
          <table>
            <caption>History</caption>
          </table>
        </ScrollableTableRegion>
        <ScrollableTableRegion>
          <table>
            <caption>History</caption>
          </table>
        </ScrollableTableRegion>
      </>
    );

    const captions = document.querySelectorAll('caption');
    expect(captions[0].id).not.toBe(captions[1].id);
  });

  it('scrolls horizontally with the arrow keys while the region is focused', () => {
    const { container, getByRole } = render(
      <ScrollableTableRegion>
        <table>
          <caption>Charge history</caption>
        </table>
      </ScrollableTableRegion>
    );
    setScrollableDimensions(container);
    const region = getByRole('region');

    region.focus();
    expect(document.activeElement).toBe(region);

    fireEvent.keyDown(region, { key: 'ArrowRight' });
    expect(region.scrollLeft).toBe(120);

    fireEvent.keyDown(region, { key: 'ArrowLeft' });
    expect(region.scrollLeft).toBe(80);
  });

  it('does not intercept arrow keys from descendants', () => {
    const { container, getByRole } = render(
      <ScrollableTableRegion>
        <table>
          <caption>History</caption>
          <tbody>
            <tr>
              <td>
                <button type='button'>Edit</button>
              </td>
            </tr>
          </tbody>
        </table>
      </ScrollableTableRegion>
    );
    setScrollableDimensions(container);
    const region = getByRole('region');
    const button = getByRole('button');

    fireEvent.keyDown(button, { key: 'ArrowRight' });

    expect(region.scrollLeft).toBe(80);
  });
});
