declare module 'hmrc-gds-react-components/styles.css';
declare module '*.scss';

interface Window {
  dataLayer: any[];
}

interface Inq {
  reinit: (pageMarkerId?: string) => void;
}

interface Window {
  Inq?: Inq;
  inqFrame?: any;
}
