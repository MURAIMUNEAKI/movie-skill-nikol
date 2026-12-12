import {createContext, useContext} from 'react';
import {getLayout} from './theme.js';

// 画面の向きごとの寸法（W・H・SAFE・CONTENT_W・wide）を各カットへ渡す
export const LayoutContext = createContext(getLayout('vertical'));
export const useLayout = () => useContext(LayoutContext);
