// 性能监控工具函数

// 格式化时间（毫秒转换为友好显示）
export const formatTime = (milliseconds) => {
  if (!milliseconds) return 'N/A';

  const ms = parseFloat(milliseconds);
  if (ms < 1000) {
    return `${ms.toFixed(2)}ms`;
  } else if (ms < 60000) {
    return `${(ms / 1000).toFixed(2)}s`;
  } else {
    return `${(ms / 60000).toFixed(2)}min`;
  }
};

// 格式化文件大小
export const formatFileSize = (bytes) => {
  if (!bytes) return '0 B';

  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(2)} ${sizes[i]}`;
};

// 获取性能等级和颜色
export const getPerformanceGrade = (metric, value) => {
  if (!value) return { grade: 'N/A', color: '#999', level: 'unknown' };

  const val = parseFloat(value);

  switch (metric) {
    case 'fp': // 首次绘制
      if (val <= 1000) return { grade: '优秀', color: '#52c41a', level: 'good' };
      if (val <= 2000) return { grade: '需要改进', color: '#faad14', level: 'needs-improvement' };
      return { grade: '差', color: '#f5222d', level: 'poor' };

    case 'fcp': // 首次内容绘制
      if (val <= 1800) return { grade: '优秀', color: '#52c41a', level: 'good' };
      if (val <= 3000) return { grade: '需要改进', color: '#faad14', level: 'needs-improvement' };
      return { grade: '差', color: '#f5222d', level: 'poor' };

    case 'lcp': // 最大内容绘制
      if (val <= 2500) return { grade: '优秀', color: '#52c41a', level: 'good' };
      if (val <= 4000) return { grade: '需要改进', color: '#faad14', level: 'needs-improvement' };
      return { grade: '差', color: '#f5222d', level: 'poor' };

    case 'fid': // 首次输入延迟
      if (val <= 100) return { grade: '优秀', color: '#52c41a', level: 'good' };
      if (val <= 300) return { grade: '需要改进', color: '#faad14', level: 'needs-improvement' };
      return { grade: '差', color: '#f5222d', level: 'poor' };

    case 'cls': // 累积布局偏移
      if (val <= 0.1) return { grade: '优秀', color: '#52c41a', level: 'good' };
      if (val <= 0.25) return { grade: '需要改进', color: '#faad14', level: 'needs-improvement' };
      return { grade: '差', color: '#f5222d', level: 'poor' };

    case 'ttfb': // 首字节到达时间
      if (val <= 800) return { grade: '优秀', color: '#52c41a', level: 'good' };
      if (val <= 1800) return { grade: '需要改进', color: '#faad14', level: 'needs-improvement' };
      return { grade: '差', color: '#f5222d', level: 'poor' };

    default:
      return { grade: 'N/A', color: '#999', level: 'unknown' };
  }
};

// 计算性能分数 (0-100)
export const calculatePerformanceScore = (performanceData) => {
  const { fp, fcp, lcp, fid, cls, ttfb } = performanceData;

  let score = 0;
  let metrics = 0;

  // FP权重：15%
  if (fp) {
    const fpGrade = getPerformanceGrade('fp', fp);
    if (fpGrade.level === 'good') score += 15;
    else if (fpGrade.level === 'needs-improvement') score += 8;
    metrics++;
  }

  // FCP权重：20%
  if (fcp) {
    const fcpGrade = getPerformanceGrade('fcp', fcp);
    if (fcpGrade.level === 'good') score += 20;
    else if (fcpGrade.level === 'needs-improvement') score += 10;
    metrics++;
  }

  // LCP权重：25%
  if (lcp) {
    const lcpGrade = getPerformanceGrade('lcp', lcp);
    if (lcpGrade.level === 'good') score += 25;
    else if (lcpGrade.level === 'needs-improvement') score += 12;
    metrics++;
  }

  // FID权重：25%
  if (fid) {
    const fidGrade = getPerformanceGrade('fid', fid);
    if (fidGrade.level === 'good') score += 25;
    else if (fidGrade.level === 'needs-improvement') score += 12;
    metrics++;
  }

  // CLS权重：10%
  if (cls) {
    const clsGrade = getPerformanceGrade('cls', cls);
    if (clsGrade.level === 'good') score += 10;
    else if (clsGrade.level === 'needs-improvement') score += 5;
    metrics++;
  }

  // TTFB权重：5%
  if (ttfb) {
    const ttfbGrade = getPerformanceGrade('ttfb', ttfb);
    if (ttfbGrade.level === 'good') score += 5;
    else if (ttfbGrade.level === 'needs-improvement') score += 2;
    metrics++;
  }

  return metrics > 0 ? Math.round(score) : 0;
};

// 获取性能建议
export const getPerformanceRecommendations = (performanceData) => {
  const recommendations = [];
  const { fp, fcp, lcp, fid, cls, ttfb, memory, domNodes, resourceTiming } = performanceData;

  // FP建议
  if (fp && parseFloat(fp) > 1000) {
    recommendations.push({
      type: 'fp',
      level: parseFloat(fp) > 2000 ? 'high' : 'medium',
      title: '首次绘制(FP)过慢',
      description: '考虑优化关键渲染路径，减少阻塞资源',
      actions: [
        '减少关键CSS的大小',
        '内联关键CSS',
        '延迟加载非关键资源',
        '优化服务器响应时间',
        '使用预连接和DNS预取',
      ],
    });
  }

  // FCP建议
  if (fcp && parseFloat(fcp) > 1800) {
    recommendations.push({
      type: 'fcp',
      level: parseFloat(fcp) > 3000 ? 'high' : 'medium',
      title: '首次内容绘制(FCP)过慢',
      description: '考虑减少阻塞渲染的资源，优化关键渲染路径',
      actions: [
        '压缩并内联关键CSS',
        '延迟加载非关键JavaScript',
        '优化Web字体加载',
        '使用CDN加速资源加载',
      ],
    });
  }

  // LCP建议
  if (lcp && parseFloat(lcp) > 2500) {
    recommendations.push({
      type: 'lcp',
      level: parseFloat(lcp) > 4000 ? 'high' : 'medium',
      title: '最大内容绘制(LCP)过慢',
      description: '优化最大元素的加载速度',
      actions: [
        '优化图片资源（使用WebP格式，适当压缩）',
        '预加载重要资源',
        '优化服务器响应时间',
        '移除阻塞渲染的资源',
      ],
    });
  }

  // FID建议
  if (fid && parseFloat(fid) > 100) {
    recommendations.push({
      type: 'fid',
      level: parseFloat(fid) > 300 ? 'high' : 'medium',
      title: '首次输入延迟(FID)过长',
      description: '减少主线程阻塞，提高交互响应性',
      actions: [
        '拆分长任务',
        '优化第三方代码',
        '使用Web Workers处理计算密集型任务',
        '减少JavaScript执行时间',
      ],
    });
  }

  // CLS建议
  if (cls && parseFloat(cls) > 0.1) {
    recommendations.push({
      type: 'cls',
      level: parseFloat(cls) > 0.25 ? 'high' : 'medium',
      title: '累积布局偏移(CLS)过大',
      description: '减少页面布局的意外移动',
      actions: [
        '为图片和视频设置尺寸属性',
        '预留广告位空间',
        '避免在现有内容上方插入内容',
        '使用transform动画而非改变布局的动画',
      ],
    });
  }

  // 内存建议
  if (memory && memory.usedJSHeapSize > 50 * 1024 * 1024) { // 50MB
    recommendations.push({
      type: 'memory',
      level: memory.usedJSHeapSize > 100 * 1024 * 1024 ? 'high' : 'medium', // 100MB
      title: 'JavaScript堆内存使用过高',
      description: '检查内存泄漏和过度的内存使用',
      actions: [
        '检查并修复内存泄漏',
        '优化数据结构',
        '及时清理事件监听器',
        '使用分页或虚拟滚动',
      ],
    });
  }

  // DOM节点建议
  if (domNodes > 1500) {
    recommendations.push({
      type: 'dom',
      level: domNodes > 3000 ? 'high' : 'medium',
      title: 'DOM节点数量过多',
      description: '减少DOM节点数量以提高渲染性能',
      actions: [
        '简化DOM结构',
        '使用虚拟滚动',
        '懒加载组件',
        '移除不必要的DOM元素',
      ],
    });
  }

  // 资源加载建议
  if (resourceTiming && resourceTiming.length > 0) {
    const largeResources = resourceTiming.filter(resource => resource.size > 1024 * 1024); // 1MB
    const slowResources = resourceTiming.filter(resource => resource.duration > 2000); // 2s

    if (largeResources.length > 0) {
      recommendations.push({
        type: 'resources',
        level: 'medium',
        title: '存在大文件资源',
        description: `发现${largeResources.length}个大于1MB的资源文件`,
        actions: [
          '压缩大文件资源',
          '使用代码分割',
          '实施懒加载策略',
          '考虑使用CDN',
        ],
      });
    }

    if (slowResources.length > 0) {
      recommendations.push({
        type: 'resources',
        level: 'medium',
        title: '存在加载缓慢的资源',
        description: `发现${slowResources.length}个加载时间超过2秒的资源`,
        actions: [
          '优化网络连接',
          '使用更快的CDN',
          '启用HTTP/2',
          '优化资源缓存策略',
        ],
      });
    }
  }

  return recommendations.sort((a, b) => {
    const levelWeight = { high: 3, medium: 2, low: 1 };
    return levelWeight[b.level] - levelWeight[a.level];
  });
};

// 生成性能报告
export const generatePerformanceReport = (performanceData) => {
  const score = calculatePerformanceScore(performanceData);
  const recommendations = getPerformanceRecommendations(performanceData);

  let overallGrade = 'N/A';
  let overallColor = '#999';

  if (score >= 90) {
    overallGrade = '优秀';
    overallColor = '#52c41a';
  } else if (score >= 70) {
    overallGrade = '良好';
    overallColor = '#1890ff';
  } else if (score >= 50) {
    overallGrade = '需要改进';
    overallColor = '#faad14';
  } else if (score > 0) {
    overallGrade = '差';
    overallColor = '#f5222d';
  }

  return {
    score,
    grade: overallGrade,
    color: overallColor,
    recommendations,
    timestamp: new Date().toISOString(),
    metrics: {
      fp: performanceData.fp ? getPerformanceGrade('fp', performanceData.fp) : null,
      fcp: performanceData.fcp ? getPerformanceGrade('fcp', performanceData.fcp) : null,
      lcp: performanceData.lcp ? getPerformanceGrade('lcp', performanceData.lcp) : null,
      fid: performanceData.fid ? getPerformanceGrade('fid', performanceData.fid) : null,
      cls: performanceData.cls ? getPerformanceGrade('cls', performanceData.cls) : null,
      ttfb: performanceData.ttfb ? getPerformanceGrade('ttfb', performanceData.ttfb) : null,
    },
  };
};

// 比较两次性能数据
export const comparePerformance = (current, previous) => {
  if (!previous) return null;

  const comparison = {};
  const metrics = ['fp', 'fcp', 'lcp', 'fid', 'cls', 'ttfb', 'pageLoadTime'];

  metrics.forEach(metric => {
    const currentVal = parseFloat(current[metric]);
    const previousVal = parseFloat(previous[metric]);

    if (currentVal && previousVal) {
      const diff = currentVal - previousVal;
      const percentChange = (diff / previousVal) * 100;

      comparison[metric] = {
        current: currentVal,
        previous: previousVal,
        difference: diff,
        percentChange: percentChange.toFixed(2),
        improved: diff < 0, // 对于时间类指标，减少表示改进
      };
    }
  });

  return comparison;
};

// 导出性能数据为JSON
export const exportPerformanceData = (performanceData, filename) => {
  const report = generatePerformanceReport(performanceData);
  const exportData = {
    ...performanceData,
    report,
    exportTime: new Date().toISOString(),
    userAgent: navigator.userAgent,
    url: window.location.href,
  };

  const dataStr = JSON.stringify(exportData, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });

  const link = document.createElement('a');
  link.href = URL.createObjectURL(dataBlob);
  link.download = filename || `performance-report-${Date.now()}.json`;
  link.click();

  URL.revokeObjectURL(link.href);
};

// 检测设备类型和性能特征
export const getDeviceInfo = () => {
  const connection = navigator.connection || {};
  const memory = navigator.deviceMemory;
  const hardwareConcurrency = navigator.hardwareConcurrency;

  return {
    userAgent: navigator.userAgent,
    deviceMemory: memory ? `${memory}GB` : 'Unknown',
    hardwareConcurrency: hardwareConcurrency || 'Unknown',
    connection: {
      effectiveType: connection.effectiveType || 'Unknown',
      downlink: connection.downlink || 'Unknown',
      rtt: connection.rtt || 'Unknown',
    },
    screen: {
      width: screen.width,
      height: screen.height,
      pixelRatio: window.devicePixelRatio,
    },
    viewport: {
      width: window.innerWidth,
      height: window.innerHeight,
    },
  };
}; 