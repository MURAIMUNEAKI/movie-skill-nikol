import React from 'react';
import {Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {useLayout} from './layout.js';

// 右下の案内役（キャラクターの立ち絵を場面ごとにポーズを替えて動かす）
//   台本: "presenter": {"poses": {"stand": "assets/presenter/pose1.png", "point": "...", "file": "...", "good": "...", "mic": "..."}}
//   カットごとに "pose": "point" で指定。なければ type から自動で選ぶ
export const DEFAULT_POSE = {title: 'mic', number: 'point', points: 'point', steps: 'point', image: 'point', video: 'point', compare: 'file', quote: 'file', ending: 'good'};

export const poseOf = (shot, poses) => {
  const want = shot.pose || DEFAULT_POSE[shot.type] || 'stand';
  return poses[want] ? want : poses.stand ? 'stand' : Object.keys(poses)[0];
};

// 立ち絵の寸法（縦・横）。足元は画面の外に出して、上半身〜ひざを大きく見せる
const BOX = {
  vertical: {right: 150, bottom: -330, height: 1250},
  wide: {right: 30, bottom: -330, height: 1000},
};

export const Presenter = ({presenter, shots, cur}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {wide, W} = useLayout();
  const poses = presenter.poses || {};
  if (!Object.keys(poses).length || !shots.length) return null;
  const box = BOX[wide ? 'wide' : 'vertical'];
  const shot = shots[cur] || shots[0];
  const prev = shots[cur - 1];
  const local = frame - shot.from;
  const pose = poseOf(shot, poses);
  const prevPose = prev ? poseOf(prev, poses) : null;

  // 登場（下からせり上がる）
  const enter = spring({frame: frame - 2, fps, config: {damping: 14, mass: 0.8}});
  // ポーズが替わった瞬間：ぴょんと跳ねる＋少し大きく
  const changed = prevPose && prevPose !== pose;
  const hop = changed ? spring({frame: local, fps, config: {damping: 7, mass: 0.5}}) : 1;
  const hopY = changed ? Math.sin(Math.min(1, local / 10) * Math.PI) * -40 : 0;
  const fade = changed ? interpolate(local, [0, 6], [0, 1], {extrapolateRight: 'clamp'}) : 1;
  // 話している間は小さく弾む／いつもは呼吸
  const a = shot.from + (shot.audioOffset || 0);
  const talking = frame >= a && frame < a + (shot.voiceFrames || 0);
  const talkY = talking ? Math.abs(Math.sin(frame / 3.3)) * -7 : 0;
  const breath = 1 + Math.sin(frame / 22) * 0.008;
  const sway = Math.sin(frame / 37) * 0.8;

  // 口パク：閉じた口の絵（presenter.closed）があれば、声が小さい・止まっているコマで差し替える
  const closed = presenter.closed || {};
  const mouthOpen = talking && shot.mouth ? shot.mouth[frame - a] === '1' : false;
  const showClosed = closed[pose] && !mouthOpen;
  const style = (o) => ({position: 'absolute', right: 0, bottom: 0, height: box.height, width: 'auto', opacity: o, filter: 'drop-shadow(0 14px 22px rgba(0,0,0,0.35)) drop-shadow(0 0 3px rgba(255,255,255,0.9))'});
  return (
    <div style={{position: 'absolute', right: box.right, bottom: box.bottom, height: box.height, width: W, pointerEvents: 'none',
      transform: `translateY(${(1 - enter) * 700 + hopY + talkY}px) rotate(${sway}deg) scale(${(0.94 + 0.06 * hop) * breath})`, transformOrigin: 'right bottom'}}>
      {changed && fade < 1 ? <Img src={staticFile(poses[prevPose])} style={style(1 - fade)} /> : null}
      <Img src={staticFile(poses[pose])} style={style(showClosed ? 0 : fade)} />
      {closed[pose] ? <Img src={staticFile(closed[pose])} style={style(showClosed ? fade : 0)} /> : null}
    </div>
  );
};
