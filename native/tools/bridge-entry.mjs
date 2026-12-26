import { Capacitor, registerPlugin } from '@capacitor/core';
import { App } from '@capacitor/app';
import { WayneHealth } from '@wayneprotocol/health';
const WayneDevice=registerPlugin('WayneDevice');
window.WayneNative = Object.freeze({capacitor: Capacitor, plugin: WayneHealth, device: WayneDevice, app: App});
