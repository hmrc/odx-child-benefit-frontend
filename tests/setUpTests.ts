import '@testing-library/jest-dom';
import { configure } from '@testing-library/react';
import 'jest-fetch-mock';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import translationEN from '../assets/i18n/en.json';
import translationCY from '../assets/i18n/cy.json';
import { TextEncoder, TextDecoder } from 'util';

global.TextEncoder = TextEncoder;
// @ts-ignore
global.TextDecoder = TextDecoder;


i18n.use(initReactI18next).init({
  lng: 'en',
  resources: {
    en: {
      translation: translationEN
    },
    cy: {
      translation: translationCY
    }
  },
  fallbackLng: 'en',
  debug: false
});

export default i18n;

configure({ testIdAttribute: 'data-test-id' });

class MockResizeObserver implements ResizeObserver {
  constructor(_callback: ResizeObserverCallback) {
    void _callback;
  }

  observe(_target: Element, _options?: ResizeObserverOptions): void {
    void _target;
    void _options;
  }

  unobserve(_target: Element): void {
    void _target;
  }

  disconnect(): void {}
}

global.ResizeObserver = MockResizeObserver;
