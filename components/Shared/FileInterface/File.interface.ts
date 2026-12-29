export interface FileInterface {
  uid: string;
  lastModified: number;
  lastModifiedDate: Date;
  name: string;
  size: number;
  type: string;
  percent: number;
  originFileObj: OriginFileObj;
  status: string;
  response: string;
  xhr: Xhr;
  thumbUrl: string;
}

export interface OriginFileObj {
  uid: string;
  lastModified: number;
  lastModifiedDate: Date;
  name: string;
  type: string;
  size: number;
  webkitRelativePath: string;
}

export interface Xhr {}
