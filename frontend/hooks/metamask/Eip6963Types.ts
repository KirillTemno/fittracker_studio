export interface Eip6963ProviderInfo {
  uuid: string;
  name: string;
  rdns?: string;
  icon?: string;
}

export interface Eip6963ProviderDetail {
  info: Eip6963ProviderInfo;
  // The actual provider object announced by the wallet
  provider: any;
}

export interface Eip6963AnnounceProviderEvent extends Event {
  detail: Eip6963ProviderDetail;
}


