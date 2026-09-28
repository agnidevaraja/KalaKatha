declare module '@svg-maps/india' {
  export interface SvgLocation {
    id: string;
    name: string;
    path: string;
  }
  export interface SvgMap {
    label: string;
    viewBox: string;
    locations: SvgLocation[];
  }
  const IndiaMapData: SvgMap;
  export default IndiaMapData;
}
