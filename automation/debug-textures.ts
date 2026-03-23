import { launchGame } from './launch';
import { FatmanController } from './controller';

async function debugTextures() {
  console.log('\n=== TEXTURE DEBUG ===\n');

  const { page, browser } = await launchGame();

  const controller = new FatmanController(page);

  // Wait for game to load
  await page.waitForTimeout(3000);

  // Check what textures are preloaded
  const textureInfo = await page.evaluate(() => {
    const game = (window as any).__FATMAN_GAME;
    if (!game) return { error: 'Game not found' };
    
    const allKeys = game.textures.getTextureKeys();
    const bgKeys = allKeys.filter((k: string) => k.startsWith('bg-'));
    
    return {
      totalTextures: allKeys.length,
      allTextureKeys: allKeys,
      bgKeys: bgKeys,
      bgKeysCount: bgKeys.length,
      checkSpecific: {
        'bg-entrance-far': game.textures.exists('bg-entrance-far'),
        'bg-entrance-mid': game.textures.exists('bg-entrance-mid'),
        'bg-entrance-near': game.textures.exists('bg-entrance-near'),
      }
    };
  });

  console.log('Texture Info:', JSON.stringify(textureInfo, null, 2));

  // Also check the scene state
  const sceneInfo = await page.evaluate(() => {
    const game = (window as any).__FATMAN_GAME;
    const scenes = game?.scene?.scenes || [];
    return {
      activeScenes: scenes.map((s: any) => s.key),
      gameSceneActive: scenes.some((s: any) => s.key === 'GameScene'),
    };
  });

  console.log('\nScene Info:', JSON.stringify(sceneInfo, null, 2));

  // Check parallaxLayers on GameScene
  const parallaxInfo = await page.evaluate(() => {
    const game = (window as any).__FATMAN_GAME;
    const gameScene = game?.scene?.getScene('GameScene') as any;
    const debugParallax = (window as any).__DEBUG_PARALLAX;
    return {
      hasGameScene: !!gameScene,
      createParallaxCalled: (window as any).__PARALLAX_CREATE_CALLED,
      parallaxLayersCount: gameScene?.parallaxLayers?.length ?? 0,
      parallaxLayers: gameScene?.parallaxLayers?.map((l: any) => ({
        key: l.texture?.key,
        hasTexture: !!l.texture,
        hasBaseTexture: !!l.texture?.baseTexture,
      })) ?? [],
      debugParallax: debugParallax,
    };
  });

  console.log('\nParallax Info:', JSON.stringify(parallaxInfo, null, 2));

  await browser.close();
}

debugTextures().catch(console.error);
