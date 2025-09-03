import { useState, useEffect, useRef } from 'react';

// Web Vitals 性能指标Hook
export const usePerformanceMonitor = () => {
  const [performanceData, setPerformanceData] = useState({
    // Web Vitals 核心指标
    fp: null, // 首次绘制
    fcp: null, // 首次内容绘制
    lcp: null, // 最大内容绘制
    fid: null, // 首次输入延迟
    cls: null, // 累积布局偏移
    ttfb: null, // 首字节到达时间

    // 自定义性能指标
    pageLoadTime: null, // 页面加载时间
    domContentLoaded: null, // DOM内容加载完成时间
    resourcesLoaded: null, // 资源加载完成时间

    // 内存和网络信息
    memory: null,
    connection: null,

    // DOM相关
    domNodes: 0,

    // 导航时间
    navigationTiming: null,

    // 资源时间
    resourceTiming: [],

    // 运行时性能
    jsHeapSize: null,
    renderCount: 0,
  });

  const observerRef = useRef(null);
  const renderCountRef = useRef(0);

  // 获取导航时间信息
  const getNavigationTiming = () => {
    if (!window.performance || !window.performance.timing) return null;

    const timing = window.performance.timing;
    return {
      connectTime: timing.connectEnd - timing.connectStart,
      domainLookupTime: timing.domainLookupEnd - timing.domainLookupStart,
      responseTime: timing.responseEnd - timing.requestStart,
      domContentLoadedTime: timing.domContentLoadedEventEnd - timing.navigationStart,
      loadEventTime: timing.loadEventEnd - timing.navigationStart,
      redirectTime: timing.redirectEnd - timing.redirectStart,
      unloadTime: timing.unloadEventEnd - timing.unloadEventStart,
    };
  };

  // 获取资源时间信息
  const getResourceTiming = () => {
    if (!window.performance || !window.performance.getEntriesByType) return [];

    return window.performance.getEntriesByType('resource').map(resource => ({
      name: resource.name,
      duration: resource.duration,
      size: resource.transferSize || 0,
      type: resource.initiatorType,
      startTime: resource.startTime,
    }));
  };

  // 获取内存信息
  const getMemoryInfo = () => {
    if (!window.performance || !window.performance.memory) return null;

    const memory = window.performance.memory;
    return {
      usedJSHeapSize: memory.usedJSHeapSize,
      totalJSHeapSize: memory.totalJSHeapSize,
      jsHeapSizeLimit: memory.jsHeapSizeLimit,
      usedJSHeapSizeMB: (memory.usedJSHeapSize / 1048576).toFixed(2),
      totalJSHeapSizeMB: (memory.totalJSHeapSize / 1048576).toFixed(2),
    };
  };

  // 获取网络连接信息
  const getConnectionInfo = () => {
    if (!navigator.connection) return null;

    const connection = navigator.connection;
    return {
      effectiveType: connection.effectiveType,
      downlink: connection.downlink,
      rtt: connection.rtt,
      saveData: connection.saveData,
    };
  };

  // 获取DOM节点数量
  const getDOMNodesCount = () => {
    return document.getElementsByTagName('*').length;
  };

  // 检查并获取已存在的性能条目
  const getExistingPerformanceEntries = () => {
    console.log('检查已存在的性能条目...');

    if (!window.performance || !window.performance.getEntriesByType) {
      console.warn('Performance API 不支持');
      return;
    }

    // 检查Paint事件（FP和FCP）
    const paintEntries = window.performance.getEntriesByType('paint');
    console.log('Paint entries:', paintEntries);

    paintEntries.forEach(entry => {
      if (entry.name === 'first-paint') {
        console.log('发现已存在的FP:', entry.startTime);
        setPerformanceData(prev => ({
          ...prev,
          fp: entry.startTime.toFixed(2),
        }));
      }
      if (entry.name === 'first-contentful-paint') {
        console.log('发现已存在的FCP:', entry.startTime);
        setPerformanceData(prev => ({
          ...prev,
          fcp: entry.startTime.toFixed(2),
        }));
      }
    });

    // 检查LCP事件
    const lcpEntries = window.performance.getEntriesByType('largest-contentful-paint');
    console.log('LCP entries:', lcpEntries);

    if (lcpEntries.length > 0) {
      const lastLCP = lcpEntries[lcpEntries.length - 1];
      console.log('发现已存在的LCP:', lastLCP.startTime);
      setPerformanceData(prev => ({
        ...prev,
        lcp: lastLCP.startTime.toFixed(2),
      }));
    }

    // 检查Layout Shift事件
    const layoutShiftEntries = window.performance.getEntriesByType('layout-shift');
    console.log('Layout shift entries:', layoutShiftEntries);

    if (layoutShiftEntries.length > 0) {
      let clsValue = 0;
      layoutShiftEntries.forEach(entry => {
        if (!entry.hadRecentInput) {
          clsValue += entry.value;
        }
      });
      if (clsValue > 0) {
        console.log('发现已存在的CLS:', clsValue);
        setPerformanceData(prev => ({
          ...prev,
          cls: clsValue.toFixed(4),
        }));
      }
    }

    // 检查Navigation事件（TTFB）
    const navigationEntries = window.performance.getEntriesByType('navigation');
    console.log('Navigation entries:', navigationEntries);

    if (navigationEntries.length > 0) {
      const nav = navigationEntries[0];
      const ttfb = nav.responseStart - nav.requestStart;
      console.log('发现已存在的TTFB:', ttfb);
      setPerformanceData(prev => ({
        ...prev,
        ttfb: ttfb.toFixed(2),
      }));
    }
  };

  // 监控Web Vitals指标
  const observeWebVitals = () => {
    console.log('开始设置 Performance Observers...');

    const observers = [];

    try {
      // 监控FP和FCP (首次绘制和首次内容绘制)
      if ('PerformanceObserver' in window) {
        const paintObserver = new PerformanceObserver((entryList) => {
          const entries = entryList.getEntries();
          entries.forEach((entry) => {
            console.log('Paint Observer - entry:', entry);
            if (entry.name === 'first-paint') {
              console.log('新的FP事件:', entry.startTime);
              setPerformanceData(prev => ({
                ...prev,
                fp: entry.startTime.toFixed(2),
              }));
            }
            if (entry.name === 'first-contentful-paint') {
              console.log('新的FCP事件:', entry.startTime);
              setPerformanceData(prev => ({
                ...prev,
                fcp: entry.startTime.toFixed(2),
              }));
            }
          });
        });

        paintObserver.observe({ entryTypes: ['paint'] });
        observers.push(paintObserver);
      }

      // 监控LCP (最大内容绘制)
      const lcpObserver = new PerformanceObserver((entryList) => {
        const entries = entryList.getEntries();
        const lastEntry = entries[entries.length - 1];
        if (lastEntry) {
          console.log('新的LCP事件:', lastEntry.startTime);
          setPerformanceData(prev => ({
            ...prev,
            lcp: lastEntry.startTime.toFixed(2),
          }));
        }
      });

      lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
      observers.push(lcpObserver);

      // 监控FID (首次输入延迟)
      const fidObserver = new PerformanceObserver((entryList) => {
        const entries = entryList.getEntries();
        entries.forEach((entry) => {
          console.log('新的FID事件:', entry.processingStart - entry.startTime);
          setPerformanceData(prev => ({
            ...prev,
            fid: (entry.processingStart - entry.startTime).toFixed(2),
          }));
        });
      });

      fidObserver.observe({ entryTypes: ['first-input'] });
      observers.push(fidObserver);

      // 监控CLS (累积布局偏移)
      const clsObserver = new PerformanceObserver((entryList) => {
        const entries = entryList.getEntries();
        let clsValue = 0;
        entries.forEach((entry) => {
          if (!entry.hadRecentInput) {
            clsValue += entry.value;
          }
        });
        console.log('新的CLS事件:', clsValue);
        setPerformanceData(prev => ({
          ...prev,
          cls: prev.cls ? (parseFloat(prev.cls) + clsValue).toFixed(4) : clsValue.toFixed(4),
        }));
      });

      clsObserver.observe({ entryTypes: ['layout-shift'] });
      observers.push(clsObserver);

    } catch (error) {
      console.warn('Performance Observer 设置失败:', error);
    }

    return {
      disconnect: () => {
        observers.forEach(observer => observer.disconnect());
      },
    };
  };

  // 更新渲染次数
  const updateRenderCount = () => {
    renderCountRef.current += 1;
    // 只在收集数据时同步更新到state，避免无限循环
  };

  // 获取当前渲染次数
  const getCurrentRenderCount = () => {
    return renderCountRef.current;
  };

  useEffect(() => {
    console.log('usePerformanceMonitor 初始化...');

    // 首先检查已存在的性能条目
    getExistingPerformanceEntries();

    // 页面加载完成后收集基础性能数据
    const collectInitialData = () => {
      console.log('收集初始性能数据...');
      const timing = window.performance.timing;
      if (timing.loadEventEnd > 0) {
        const data = {
          pageLoadTime: timing.loadEventEnd - timing.navigationStart,
          domContentLoaded: timing.domContentLoadedEventEnd - timing.navigationStart,
          resourcesLoaded: timing.loadEventEnd - timing.navigationStart,
          ttfb: timing.responseStart - timing.navigationStart,
          navigationTiming: getNavigationTiming(),
          resourceTiming: getResourceTiming(),
          memory: getMemoryInfo(),
          connection: getConnectionInfo(),
          domNodes: getDOMNodesCount(),
          jsHeapSize: getMemoryInfo(),
          renderCount: getCurrentRenderCount(),
        };

        console.log('初始性能数据:', data);

        setPerformanceData(prev => ({
          ...prev,
          ...data,
        }));
      }
    };

    // 立即收集一次数据
    collectInitialData();

    // 页面加载完成后再次收集
    if (document.readyState === 'complete') {
      collectInitialData();
    } else {
      window.addEventListener('load', collectInitialData);
    }

    // 开始监控Web Vitals
    const observer = observeWebVitals();
    observerRef.current = observer;

    // 定期更新内存和DOM信息
    const interval = setInterval(() => {
      setPerformanceData(prev => ({
        ...prev,
        memory: getMemoryInfo(),
        domNodes: getDOMNodesCount(),
        jsHeapSize: getMemoryInfo(),
        renderCount: getCurrentRenderCount(),
      }));
    }, 5000); // 每5秒更新一次

    // 监听页面可见性变化
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        setPerformanceData(prev => ({
          ...prev,
          memory: getMemoryInfo(),
          connection: getConnectionInfo(),
          renderCount: getCurrentRenderCount(),
        }));
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      console.log('清理 Performance Monitor...');
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
      clearInterval(interval);
      window.removeEventListener('load', collectInitialData);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // 在每次渲染时安静地更新计数，但不触发状态更新
  updateRenderCount();

  // 手动收集当前性能数据
  const collectCurrentData = () => {
    console.log('手动收集性能数据...');

    // 重新检查已存在的性能条目
    getExistingPerformanceEntries();

    setPerformanceData(prev => ({
      ...prev,
      memory: getMemoryInfo(),
      connection: getConnectionInfo(),
      domNodes: getDOMNodesCount(),
      resourceTiming: getResourceTiming(),
      navigationTiming: getNavigationTiming(),
      renderCount: getCurrentRenderCount(),
    }));
  };

  // 清除性能数据缓存
  const clearPerformanceData = () => {
    if (window.performance && window.performance.clearResourceTimings) {
      window.performance.clearResourceTimings();
    }
    renderCountRef.current = 0;
    setPerformanceData(prev => ({
      ...prev,
      resourceTiming: [],
      renderCount: 0,
    }));
  };

  return {
    performanceData,
    collectCurrentData,
    clearPerformanceData,
    isSupported: !!(window.performance && window.PerformanceObserver),
  };
};

export default usePerformanceMonitor;