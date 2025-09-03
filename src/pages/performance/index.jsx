import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Statistic,
  Progress,
  Timeline,
  Table,
  Button,
  Space,
  Alert,
  Tabs,
  Typography,
  Tag,
  Empty,
  Select,
} from 'antd';
import {
  DashboardOutlined,
  ReloadOutlined,
  DownloadOutlined,
  HistoryOutlined,
  BugOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { Line, Gauge } from '@ant-design/plots';
import usePerformanceMonitor from '../../hooks/usePerformanceMonitor';
import {
  formatTime,
  generatePerformanceReport,
  exportPerformanceData,
  getPerformanceGrade,
} from '../../utils/performanceUtils';

const { Title, Text, Paragraph } = Typography;

const PerformanceDashboard = () => {
  const { performanceData, collectCurrentData, isSupported } = usePerformanceMonitor();
  const [historicalData, setHistoricalData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedTimeRange, setSelectedTimeRange] = useState('1h');

  // 模拟历史数据
  // useEffect(() => {
  //   const generateMockData = () => {
  //     const data = [];
  //     const now = Date.now();
  //     for (let i = 23; i >= 0; i--) {
  //       const timestamp = now - (i * 60 * 60 * 1000); // 每小时一个数据点
  //       data.push({
  //         timestamp,
  //         time: new Date(timestamp).toLocaleTimeString(),
  //         fcp: Math.random() * 2000 + 1000,
  //         lcp: Math.random() * 3000 + 1500,
  //         fid: Math.random() * 200 + 50,
  //         cls: Math.random() * 0.3,
  //         score: Math.floor(Math.random() * 40 + 60), // 60-100分
  //       });
  //     }
  //     return data;
  //   };

  //   setHistoricalData(generateMockData());
  // }, []);

  // 实时更新当前数据
  useEffect(() => {
    if (performanceData.fp || performanceData.fcp) {
      const newDataPoint = {
        timestamp: Date.now(),
        time: new Date().toLocaleTimeString(),
        fp: parseFloat(performanceData.fp) || 0,
        fcp: parseFloat(performanceData.fcp) || 0,
        lcp: parseFloat(performanceData.lcp) || 0,
        fid: parseFloat(performanceData.fid) || 0,
        cls: parseFloat(performanceData.cls) || 0,
        score: generatePerformanceReport(performanceData).score,
      };

      setHistoricalData(prev => [...prev.slice(-23), newDataPoint]);
    }
  }, [performanceData]);

  const handleRefresh = async () => {
    setLoading(true);
    try {
      await collectCurrentData();
    } finally {
      setLoading(false);
    }
  };

  if (!isSupported) {
    return (
      <Card>
        <Alert
          message="浏览器不支持"
          description="您的浏览器不支持Performance Observer API，无法使用性能监控功能。"
          type="warning"
          showIcon
        />
      </Card>
    );
  }

  const report = generatePerformanceReport(performanceData);

  // 核心指标配置
  const vitalsConfig = [
    {
      key: 'fp',
      title: 'FP',
      subtitle: '首次绘制',
      description: '衡量浏览器首次向屏幕绘制像素的时间点',
      value: performanceData.fp,
      unit: 'ms',
      thresholds: { good: 1000, needsImprovement: 2000 },
    },
    {
      key: 'fcp',
      title: 'FCP',
      subtitle: '首次内容绘制',
      description: '衡量页面从开始加载到页面内容的任何部分在屏幕上完成渲染的时间',
      value: performanceData.fcp,
      unit: 'ms',
      thresholds: { good: 1800, needsImprovement: 3000 },
    },
    {
      key: 'lcp',
      title: 'LCP',
      subtitle: '最大内容绘制',
      description: '衡量页面的主要内容可能完成渲染的时间点',
      value: performanceData.lcp,
      unit: 'ms',
      thresholds: { good: 2500, needsImprovement: 4000 },
    },
    {
      key: 'fid',
      title: 'FID',
      subtitle: '首次输入延迟',
      description: '衡量从用户首次与页面交互到浏览器实际开始处理事件处理程序的时间',
      value: performanceData.fid,
      unit: 'ms',
      thresholds: { good: 100, needsImprovement: 300 },
    },
    {
      key: 'cls',
      title: 'CLS',
      subtitle: '累积布局偏移',
      description: '衡量页面整个生命周期中发生的所有意外布局偏移的累积分数',
      value: performanceData.cls,
      unit: '',
      thresholds: { good: 0.1, needsImprovement: 0.25 },
    },
  ];

  // 趋势图配置
  const chartConfig = {
    data: historicalData,
    xField: 'time',
    yField: 'score',
    point: {
      size: 4,
      shape: 'circle',
    },
    line: {
      color: '#1890ff',
    },
    smooth: true,
    height: 300,
  };

  // Web Vitals 趋势图
  const vitalsChartConfig = {
    data: historicalData.map(item => [
      { metric: 'FP', value: item.fp, time: item.time },
      { metric: 'FCP', value: item.fcp, time: item.time },
      { metric: 'LCP', value: item.lcp, time: item.time },
      { metric: 'FID', value: item.fid, time: item.time },
    ]).flat(),
    xField: 'time',
    yField: 'value',
    seriesField: 'metric',
    height: 300,
  };

  // 资源加载表格
  const resourceColumns = [
    {
      title: '资源名称',
      dataIndex: 'name',
      key: 'name',
      render: (text) => {
        const fileName = text.split('/').pop();
        return <Text ellipsis={{ tooltip: text }}>{fileName}</Text>;
      },
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (type) => <Tag color="blue">{type}</Tag>,
    },
    {
      title: '大小',
      dataIndex: 'size',
      key: 'size',
      render: (size) => {
        if (size > 0) {
          return `${(size / 1024).toFixed(2)} KB`;
        }
        return 'N/A';
      },
    },
    {
      title: '加载时间',
      dataIndex: 'duration',
      key: 'duration',
      render: (duration) => formatTime(duration),
      sorter: (a, b) => a.duration - b.duration,
    },
  ];

  // 性能得分仪表盘
  const scoreGaugeConfig = {
    percent: report.score / 100,
    range: {
      color: report.color,
    },
    indicator: {
      pointer: {
        style: {
          stroke: '#D0D0D0',
        },
      },
      pin: {
        style: {
          stroke: '#D0D0D0',
        },
      },
    },
    statistic: {
      content: {
        style: {
          fontSize: '36px',
          lineHeight: '36px',
        },
        formatter: () => `${report.score}`,
      },
    },
    height: 200,
  };

  // 概览标签页内容
  const renderOverviewTab = () => (
    <div>
      {/* 总体得分 */}
      <Row gutter={24} style={{ marginBottom: 24 }}>
        <Col xs={24} md={8}>
          <Card title="性能得分" extra={<Tag color={report.color}>{report.grade}</Tag>}>
            <Gauge {...scoreGaugeConfig} />
            <div style={{ textAlign: 'center', marginTop: 16 }}>
              <Text strong style={{ color: report.color }}>
                {report.grade}
              </Text>
            </div>
          </Card>
        </Col>
        <Col xs={24} md={16}>
          <Card title="性能趋势" extra={<HistoryOutlined />}>
            {historicalData.length > 0 ? (
              <Line {...chartConfig} />
            ) : (
              <Empty description="暂无历史数据" />
            )}
          </Card>
        </Col>
      </Row>

      {/* Web Vitals 核心指标 */}
      <Card title="Web Vitals 核心指标" style={{ marginBottom: 24 }}>
        <Row gutter={16}>
          {vitalsConfig.map(metric => {
            const grade = getPerformanceGrade(metric.key, metric.value);
            const value = parseFloat(metric.value) || 0;
            const percent = Math.min((value / (metric.thresholds.needsImprovement * 1.5)) * 100, 100);

            return (
              <Col xs={24} sm={12} md={6} key={metric.key}>
                <Card size="small" hoverable>
                  <Statistic
                    title={
                      <Space>
                        <span>{metric.title}</span>
                        <Tag color={grade.color} size="small">
                          {grade.grade}
                        </Tag>
                      </Space>
                    }
                    value={metric.value || 'N/A'}
                    suffix={metric.unit}
                    valueStyle={{ color: grade.color }}
                  />
                  <div style={{ marginTop: 8 }}>
                    <Text type="secondary" style={{ fontSize: '12px' }}>
                      {metric.subtitle}
                    </Text>
                  </div>
                  <Progress
                    percent={percent}
                    strokeColor={grade.color}
                    showInfo={false}
                    size="small"
                    style={{ marginTop: 8 }}
                  />
                </Card>
              </Col>
            );
          })}
        </Row>
      </Card>

      {/* 其他指标 */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col xs={24} md={12}>
          <Card title="系统信息">
            <Row gutter={16}>
              <Col span={12}>
                <Statistic
                  title="DOM节点数"
                  value={performanceData.domNodes}
                  suffix="个"
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title="渲染次数"
                  value={performanceData.renderCount}
                  suffix="次"
                />
              </Col>
            </Row>
            {performanceData.memory && (
              <Row gutter={16} style={{ marginTop: 16 }}>
                <Col span={12}>
                  <Statistic
                    title="内存使用"
                    value={performanceData.memory.usedJSHeapSizeMB}
                    suffix="MB"
                  />
                </Col>
                <Col span={12}>
                  <Progress
                    type="circle"
                    size={60}
                    percent={Math.round((performanceData.memory.usedJSHeapSize / performanceData.memory.jsHeapSizeLimit) * 100)}
                    format={percent => `${percent}%`}
                  />
                </Col>
              </Row>
            )}
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="网络信息">
            {performanceData.connection ? (
              <div>
                <Row gutter={16}>
                  <Col span={12}>
                    <Statistic
                      title="网络类型"
                      value={performanceData.connection.effectiveType}
                    />
                  </Col>
                  <Col span={12}>
                    <Statistic
                      title="下行速度"
                      value={performanceData.connection.downlink}
                      suffix="Mbps"
                    />
                  </Col>
                </Row>
                <Row gutter={16} style={{ marginTop: 16 }}>
                  <Col span={12}>
                    <Statistic
                      title="往返时间"
                      value={performanceData.connection.rtt}
                      suffix="ms"
                    />
                  </Col>
                  <Col span={12}>
                    <Tag color={performanceData.connection.saveData ? 'orange' : 'green'}>
                      {performanceData.connection.saveData ? '省流模式' : '正常模式'}
                    </Tag>
                  </Col>
                </Row>
              </div>
            ) : (
              <Empty description="无网络信息" />
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );

  // 详细分析标签页内容
  const renderDetailsTab = () => (
    <div>
      {/* Web Vitals 趋势 */}
      <Card title="Web Vitals 趋势分析" style={{ marginBottom: 24 }}>
        {historicalData.length > 0 ? (
          <Line {...vitalsChartConfig} />
        ) : (
          <Empty description="暂无历史数据" />
        )}
      </Card>

      {/* 资源加载分析 */}
      <Card title="资源加载分析">
        {performanceData.resourceTiming && performanceData.resourceTiming.length > 0 ? (
          <Table
            columns={resourceColumns}
            dataSource={performanceData.resourceTiming.map((item, index) => ({
              ...item,
              key: index,
            }))}
            pagination={{ pageSize: 10 }}
            scroll={{ x: 800 }}
          />
        ) : (
          <Empty description="暂无资源数据" />
        )}
      </Card>
    </div>
  );

  // 性能建议标签页内容
  const renderRecommendationsTab = () => (
    <Card title="性能优化建议">
      {report.recommendations.length > 0 ? (
        <Timeline>
          {report.recommendations.map((item, index) => (
            <Timeline.Item
              key={index}
              color={item.level === 'high' ? 'red' : 'orange'}
              dot={item.level === 'high' ? <BugOutlined /> : <SettingOutlined />}
            >
              <Card size="small" style={{ marginLeft: 16 }}>
                <Space>
                  <Title level={5} style={{ margin: 0 }}>
                    {item.title}
                  </Title>
                  <Tag color={item.level === 'high' ? 'red' : 'orange'}>
                    {item.level === 'high' ? '高优先级' : '中优先级'}
                  </Tag>
                </Space>
                <Paragraph style={{ marginTop: 8, marginBottom: 8 }}>
                  {item.description}
                </Paragraph>
                <div>
                  <Text strong>建议措施：</Text>
                  <ul style={{ marginTop: 8, paddingLeft: 20 }}>
                    {item.actions.map((action, actionIndex) => (
                      <li key={actionIndex}>{action}</li>
                    ))}
                  </ul>
                </div>
              </Card>
            </Timeline.Item>
          ))}
        </Timeline>
      ) : (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Title level={4} type="success">
            🎉 性能表现优秀！
          </Title>
          <Paragraph>
            当前网站性能各项指标均表现良好，无需特别优化。
          </Paragraph>
        </div>
      )}
    </Card>
  );

  // Tabs配置项
  const tabItems = [
    {
      key: 'overview',
      label: '概览',
      children: renderOverviewTab(),
    },
    {
      key: 'details',
      label: '详细分析',
      children: renderDetailsTab(),
    },
    {
      key: 'recommendations',
      label: '性能建议',
      children: renderRecommendationsTab(),
    },
  ];

  return (
    <div className="performance-dashboard">
      {/* 页面标题 */}
      <div style={{ marginBottom: 24 }}>
        <Title level={2}>
          <DashboardOutlined /> 性能监控仪表板
        </Title>
        <Paragraph type="secondary">
          实时监控网站性能指标，基于Web Vitals标准提供全面的性能分析和优化建议
        </Paragraph>
      </div>

      {/* 操作栏 */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col>
          <Space>
            <Button
              type="primary"
              icon={<ReloadOutlined />}
              onClick={handleRefresh}
              loading={loading}
            >
              刷新数据
            </Button>
            <Button
              icon={<DownloadOutlined />}
              onClick={() => exportPerformanceData(performanceData)}
            >
              导出报告
            </Button>
            <Select
              value={selectedTimeRange}
              onChange={setSelectedTimeRange}
              style={{ width: 120 }}
            >
              <Select.Option value="1h">最近1小时</Select.Option>
              <Select.Option value="24h">最近24小时</Select.Option>
              <Select.Option value="7d">最近7天</Select.Option>
            </Select>
          </Space>
        </Col>
      </Row>

      <Tabs defaultActiveKey="overview" items={tabItems} />
    </div>
  );
};

export default PerformanceDashboard; 