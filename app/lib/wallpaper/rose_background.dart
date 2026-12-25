// 凌霄中枢:内置粉渐变页面背景图。
//
// 背景图来自 assets/brand/rose_gradient.png(浅粉 → 玫粉竖向渐变),解码一次后全
// App 复用。主题包壁纸走文件路径的 FrameSource,读不了 rootBundle 内置 asset,
// 所以这里单独解码成 ui.Image,交给 [BackdropPicture] 铺在默认渐变之上。
//
// 解码失败或测试环境没有该 asset 时,[image] 保持 null,[AppBackdrop] 回退到
// 主题自带的渐变,不报错。

import 'dart:ui' as ui;

import 'package:flutter/services.dart';

/// 全局复用的粉渐变背景图;null 表示尚未就绪或解码失败。
abstract final class RoseBackground {
  static ui.Image? image;

  /// 冷启动预热:在首帧之前解码好,避免背景图晚到一帧而闪一下渐变。
  static Future<void> precache() async {
    try {
      final data = await rootBundle.load('assets/brand/rose_gradient.png');
      final codec = await ui.instantiateImageCodec(data.buffer.asUint8List());
      final frame = await codec.getNextFrame();
      image = frame.image;
    } catch (_) {
      image = null;
    }
  }
}
