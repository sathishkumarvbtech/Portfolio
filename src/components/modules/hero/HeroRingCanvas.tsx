"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { WORK_FILMS } from "@/constants";
import type { ThemeMode } from "@/utils";

interface HeroRingCanvasProps {
  isActive: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
  theme: ThemeMode;
}

/**
 * Three.js cylindrical ring of curved video screens rotating slowly behind the hero portrait.
 * Pauses both the render loop and all video elements whenever hero is off-screen.
 */
export default function HeroRingCanvas({
  isActive,
  isMobile,
  reducedMotion,
  theme,
}: HeroRingCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videosRef = useRef<HTMLVideoElement[]>([]);
  const materialsRef = useRef<THREE.MeshBasicMaterial[]>([]);
  const isActiveRef = useRef(isActive);

  useEffect(() => {
    isActiveRef.current = isActive;
    const videos = videosRef.current;
    if (reducedMotion) {
      videos.forEach((v) => v.pause());
      return;
    }

    videos.forEach((v) => {
      if (isActive) {
        v.playbackRate = 1.35;
        v.play().catch(() => {});
      } else {
        v.pause();
      }
    });
  }, [isActive, reducedMotion]);

  // Adjust screen opacity/tint cleanly when switching between Dark and Light mode
  useEffect(() => {
    materialsRef.current.forEach((mat) => {
      mat.opacity = theme === "light" ? 0.36 : 0.56;
      mat.color.set(theme === "light" ? "#9cb6da" : "#b8c8df");
      mat.needsUpdate = true;
    });
  }, [theme]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const screenCount = isMobile ? 5 : 8;
    const films = WORK_FILMS.slice(0, screenCount);

    const scene = new THREE.Scene();
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(52, width / height, 0.1, 60);
    camera.position.set(0, 0.08, 2.35);
    camera.lookAt(0, 0.04, -5);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const ringGroup = new THREE.Group();
    ringGroup.position.set(0, 0.12, -1.65);
    ringGroup.rotation.x = 0.04;
    scene.add(ringGroup);

    const radius = isMobile ? 4.35 : 5.4;
    const screenHeight = isMobile ? 1.48 : 1.9;
    const arcSpan = (Math.PI * 2) / screenCount;
    const panelArc = arcSpan * 0.72;

    const createdVideos: HTMLVideoElement[] = [];
    const createdTextures: THREE.Texture[] = [];
    const createdGeos: THREE.BufferGeometry[] = [];
    const createdMats: THREE.MeshBasicMaterial[] = [];

    const texLoader = new THREE.TextureLoader();

    films.forEach((film, idx) => {
      const geo = new THREE.CylinderGeometry(
        radius,
        radius,
        screenHeight,
        20,
        1,
        true,
        -panelArc / 2,
        panelArc
      );
      createdGeos.push(geo);

      let mapTexture: THREE.Texture;
      if (reducedMotion) {
        mapTexture = texLoader.load(film.poster, () => {
          renderer.render(scene, camera);
        });
        mapTexture.colorSpace = THREE.SRGBColorSpace;
      } else {
        const video = document.createElement("video");
        video.src = isMobile ? film.mobileVideo : film.desktopVideo;
        video.poster = film.poster;
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = "auto";
        video.playbackRate = 1.35;
        video.crossOrigin = "anonymous";
        createdVideos.push(video);

        if (isActiveRef.current) {
          video.play().catch(() => {});
        }

        const videoTex = new THREE.VideoTexture(video);
        videoTex.colorSpace = THREE.SRGBColorSpace;
        videoTex.minFilter = THREE.LinearFilter;
        videoTex.magFilter = THREE.LinearFilter;
        videoTex.wrapS = THREE.RepeatWrapping;
        videoTex.repeat.x = -1;
        videoTex.offset.x = 1;
        mapTexture = videoTex;
      }

      createdTextures.push(mapTexture);

      const mat = new THREE.MeshBasicMaterial({
        map: mapTexture,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.56,
        color: new THREE.Color("#b8c8df"),
      });
      createdMats.push(mat);

      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.y = idx * arcSpan;
      ringGroup.add(mesh);
    });

    videosRef.current = createdVideos;
    materialsRef.current = createdMats;

    let rafId = 0;
    let lastTime = performance.now();

    const renderFrame = (now: number) => {
      rafId = requestAnimationFrame(renderFrame);
      if (!isActiveRef.current || reducedMotion) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      ringGroup.rotation.y += dt * 0.14;
      renderer.render(scene, camera);
    };

    renderer.render(scene, camera);
    if (!reducedMotion) {
      rafId = requestAnimationFrame(renderFrame);
    }

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.render(scene, camera);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      createdVideos.forEach((v) => {
        v.pause();
        v.removeAttribute("src");
        v.load();
      });
      videosRef.current = [];
      materialsRef.current = [];
      createdTextures.forEach((t) => t.dispose());
      createdGeos.forEach((g) => g.dispose());
      createdMats.forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [isMobile, reducedMotion]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-0"
      aria-hidden="true"
    />
  );
}
