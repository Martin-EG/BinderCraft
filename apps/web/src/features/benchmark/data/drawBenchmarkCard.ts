// The size of a large catalog picture, so textures weigh what real cards weigh.
export const BENCHMARK_CARD = { width: 600, height: 825 };

const TILE = 25;
const HUE_STEP = 137;

export const drawBenchmarkCard = (
  context: CanvasRenderingContext2D,
  index: number,
): void => {
  const { height, width } = BENCHMARK_CARD;
  const hue = (index * HUE_STEP) % 360;
  // Varied tiles keep the file as busy as a photo, without any network.
  for (let y = 0; y < height; y += TILE) {
    for (let x = 0; x < width; x += TILE) {
      const light = 30 + ((x * 7 + y * 13 + index * 31) % 50);
      context.fillStyle = `hsl(${hue} 55% ${light}%)`;
      context.fillRect(x, y, TILE, TILE);
    }
  }
  context.fillStyle = 'white';
  context.font = 'bold 120px sans-serif';
  context.textAlign = 'center';
  context.fillText(String(index + 1), width / 2, height / 2);
};
