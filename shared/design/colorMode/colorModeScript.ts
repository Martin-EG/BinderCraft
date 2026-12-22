import { COLOR_MODE_KEY } from './colorModeStore';

export const colorModeScript = `try{const mode=localStorage.getItem('${COLOR_MODE_KEY}');if(mode==='light'||mode==='dark')document.documentElement.dataset.colorMode=mode}catch{}`;
