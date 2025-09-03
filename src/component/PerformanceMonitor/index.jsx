import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Statistic,
  Badge,
  Progress,
  Button,
  Drawer,
  Descriptions,
  Tag,
  List,
  Alert,
  Typography,
  Space,
  Tooltip,
  Switch,
} from 'antd';
import {
  DashboardOutlined,
  ReloadOutlined,
  DownloadOutlined,
  InfoCircleOutlined,
  CloseOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import usePerformanceMonitor from '../../hooks/usePerformanceMonitor';
import {
  getPerformanceGrade,
  generatePerformanceReport,
  exportPerformanceData,
  getDeviceInfo,
} from '../../utils/performanceUtils';
import './index.less';

const { Title, Text } = Typography;

const PerformanceMonitor = ({ visible, onClose, floating = false }) => {
  const { performanceData, collectCurrentData, isSupported } = usePerformanceMonitor();
  const [expanded, setExpanded] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [deviceInfo] = useState(getDeviceInfo());

  console.log(performanceData, 'performanceData');

  useEffect(() => {
    let interval;
    if (autoRefresh) {
      interval = setInterval(() => {
        collectCurrentData();
      }, 10000); // 每10秒刷新一次
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh, collectCurrentData]);

  if (!isSupported) {
    return (
      <Alert
        message="性能监控不支持"
        description="您的浏览器不支持Performance Observer API，无法使用性能监控功能。"
        type="warning"
        showIcon
      />
    );
  }

  const report = generatePerformanceReport(performanceData);

  // 核心Web Vitals指标
  const webVitalsMetrics = [
    {
      title: 'FP',
      subtitle: '首次绘制',
      value: performanceData.fp,
      unit: 'ms',
      grade: getPerformanceGrade('fp', performanceData.fp),
      description: '衡量浏览器首次向屏幕绘制像素的时间点',
    },
    {
      title: 'FCP',
      subtitle: '首次内容绘制',
      value: performanceData.fcp,
      unit: 'ms',
      grade: getPerformanceGrade('fcp', performanceData.fcp),
      description: '衡量页面从开始加载到页面内容的任何部分在屏幕上完成渲染的时间',
    },
    {
      title: 'LCP',
      subtitle: '最大内容绘制',
      value: performanceData.lcp,
      unit: 'ms',
      grade: getPerformanceGrade('lcp', performanceData.lcp),
      description: '衡量页面的主要内容可能完成渲染的时间点',
    },
    {
      title: 'FID',
      subtitle: '首次输入延迟',
      value: performanceData.fid,
      unit: 'ms',
      grade: getPerformanceGrade('fid', performanceData.fid),
      description: '衡量从用户首次与页面交互到浏览器实际开始处理事件处理程序的时间',
    },
    {
      title: 'CLS',
      subtitle: '累积布局偏移',
      value: performanceData.cls,
      unit: '',
      grade: getPerformanceGrade('cls', performanceData.cls),
      description: '衡量页面整个生命周期中发生的所有意外布局偏移的累积分数',
    },
  ];

  // 其他性能指标
  const otherMetrics = [
    {
      title: 'TTFB',
      subtitle: '首字节时间',
      value: performanceData.ttfb,
      unit: 'ms',
      grade: getPerformanceGrade('ttfb', performanceData.ttfb),
    },
    {
      title: '页面加载时间',
      value: performanceData.pageLoadTime,
      unit: 'ms',
    },
    {
      title: 'DOM节点数',
      value: performanceData.domNodes,
      unit: '个',
    },
    {
      title: '渲染次数',
      value: performanceData.renderCount,
      unit: '次',
    },
  ];

  const getStatusByLevel = (level) => {
    if (level === 'good') return 'success';
    if (level === 'needs-improvement') return 'warning';
    return 'error';
  };

  const renderMetricCard = (metric) => (
    <Col xs={24} sm={12} md={6} key={metric.title}>
      <Card className="performance-metric-card" hoverable>
        <Statistic
          title={
            <Space>
              <span>{metric.title}</span>
              {metric.description && (
                <Tooltip title={metric.description}>
                  <InfoCircleOutlined style={{ color: '#999' }} />
                </Tooltip>
              )}
            </Space>
          }
          value={metric.value ? `${metric.value}${metric.unit}` : 'N/A'}
          valueStyle={{
            color: metric.grade?.color || '#333',
            fontSize: '20px',
          }}
        />
        {metric.subtitle && (
          <div className="metric-subtitle">{metric.subtitle}</div>
        )}
        {metric.grade && (
          <Badge
            status={getStatusByLevel(metric.grade.level)}
            text={metric.grade.grade}
            style={{ marginTop: 8 }}
          />
        )}
      </Card>
    </Col>
  );

  const getScoreStatus = (score) => {
    if (score >= 70) return 'success';
    if (score >= 50) return 'warning';
    return 'error';
  };

  const renderSimpleView = () => (
    <Card
      className="performance-simple-card"
      title={
        <Space>
          <DashboardOutlined />
          <span>性能监控</span>
          <Badge
            status={getScoreStatus(report.score)}
            text={`${report.score}分`}
          />
        </Space>
      }
      extra={
        <Space>
          <Switch
            size="small"
            checked={autoRefresh}
            onChange={setAutoRefresh}
            checkedChildren="自动"
            unCheckedChildren="手动"
          />
          <Button size="small" icon={<ReloadOutlined />} onClick={collectCurrentData}>
            刷新
          </Button>
          <Button size="small" onClick={() => setExpanded(true)}>
            详情
          </Button>
          {onClose && (
            <Button size="small" icon={<CloseOutlined />} onClick={onClose} />
          )}
        </Space>
      }
      size="small"
    >
      <Row gutter={8}>
        {webVitalsMetrics.slice(0, 2).map(metric => (
          <Col span={12} key={metric.title}>
            <div className="simple-metric">
              <Text type="secondary" style={{ fontSize: '12px' }}>{metric.title}</Text>
              <div style={{ color: metric.grade?.color }}>
                {metric.value ? `${metric.value}${metric.unit}` : 'N/A'}
              </div>
            </div>
          </Col>
        ))}
      </Row>
    </Card>
  );

  const getProgressStatus = (percent) => {
    if (percent > 80) return 'exception';
    if (percent > 60) return 'active';
    return 'success';
  };

  const renderDetailedView = () => (
    <div className="performance-detailed-view">
      {/* 总体得分 */}
      <Card className="performance-score-card" style={{ marginBottom: 16 }}>
        <Row gutter={24} align="middle">
          <Col span={8}>
            <div className="score-circle">
              <Progress
                type="circle"
                percent={report.score}
                format={() => `${report.score}分`}
                strokeColor={report.color}
                size={120}
              />
            </div>
          </Col>
          <Col span={16}>
            <Space direction="vertical" size={4}>
              <Title level={4} style={{ margin: 0, color: report.color }}>
                性能等级: {report.grade}
              </Title>
              <Text type="secondary">
                基于Web Vitals核心指标的综合评分
              </Text>
              <Space>
                <Button
                  icon={<ReloadOutlined />}
                  onClick={collectCurrentData}
                  loading={false}
                >
                  刷新数据
                </Button>
                <Button
                  icon={<DownloadOutlined />}
                  onClick={() => exportPerformanceData(performanceData)}
                >
                  导出报告
                </Button>
              </Space>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* Web Vitals核心指标 */}
      <Card title="Web Vitals 核心指标" style={{ marginBottom: 16 }}>
        <Row gutter={16}>
          {webVitalsMetrics.map(renderMetricCard)}
        </Row>
      </Card>

      {/* 其他性能指标 */}
      <Card title="其他性能指标" style={{ marginBottom: 16 }}>
        <Row gutter={16}>
          {otherMetrics.map(metric => (
            <Col xs={24} sm={12} md={6} key={metric.title}>
              <Statistic
                title={metric.title}
                value={metric.value || 'N/A'}
                suffix={metric.unit}
                valueStyle={{ color: metric.grade?.color }}
              />
            </Col>
          ))}
        </Row>
      </Card>

      {/* 内存使用情况 */}
      {performanceData.memory && (
        <Card title="内存使用情况" style={{ marginBottom: 16 }}>
          <Row gutter={16}>
            <Col span={8}>
              <Statistic
                title="已使用内存"
                value={performanceData.memory.usedJSHeapSizeMB}
                suffix="MB"
              />
            </Col>
            <Col span={8}>
              <Statistic
                title="总分配内存"
                value={performanceData.memory.totalJSHeapSizeMB}
                suffix="MB"
              />
            </Col>
            <Col span={8}>
              {(() => {
                const percent = Math.round((performanceData.memory.usedJSHeapSize / performanceData.memory.jsHeapSizeLimit) * 100);
                return (
                  <Progress
                    percent={percent}
                    format={p => `${p}%`}
                    status={getProgressStatus(percent)}
                  />
                );
              })()}
            </Col>
          </Row>
        </Card>
      )}

      {/* 网络连接信息 */}
      {performanceData.connection && (
        <Card title="网络连接信息" style={{ marginBottom: 16 }}>
          <Descriptions size="small" column={2}>
            <Descriptions.Item label="网络类型">
              <Tag color="blue">{performanceData.connection.effectiveType}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="下行速度">
              {performanceData.connection.downlink} Mbps
            </Descriptions.Item>
            <Descriptions.Item label="往返时间">
              {performanceData.connection.rtt} ms
            </Descriptions.Item>
            <Descriptions.Item label="省流模式">
              {performanceData.connection.saveData ? '开启' : '关闭'}
            </Descriptions.Item>
          </Descriptions>
        </Card>
      )}

      {/* 设备信息 */}
      <Card title="设备信息" style={{ marginBottom: 16 }}>
        <Descriptions size="small" column={2}>
          <Descriptions.Item label="设备内存">
            {deviceInfo.deviceMemory}
          </Descriptions.Item>
          <Descriptions.Item label="CPU核心数">
            {deviceInfo.hardwareConcurrency}
          </Descriptions.Item>
          <Descriptions.Item label="屏幕分辨率">
            {deviceInfo.screen.width} × {deviceInfo.screen.height}
          </Descriptions.Item>
          <Descriptions.Item label="像素比">
            {deviceInfo.screen.pixelRatio}
          </Descriptions.Item>
          <Descriptions.Item label="视口大小">
            {deviceInfo.viewport.width} × {deviceInfo.viewport.height}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      {/* 性能建议 */}
      {report.recommendations.length > 0 && (
        <Card title="性能优化建议">
          <List
            dataSource={report.recommendations}
            renderItem={item => (
              <List.Item>
                <List.Item.Meta
                  avatar={
                    item.level === 'high' ? (
                      <WarningOutlined style={{ color: '#f5222d' }} />
                    ) : (
                      <InfoCircleOutlined style={{ color: '#faad14' }} />
                    )
                  }
                  title={
                    <Space>
                      <span>{item.title}</span>
                      <Tag color={item.level === 'high' ? 'red' : 'orange'}>
                        {item.level === 'high' ? '高优先级' : '中优先级'}
                      </Tag>
                    </Space>
                  }
                  description={
                    <div>
                      <div style={{ marginBottom: 8 }}>{item.description}</div>
                      <div>
                        <Text strong>建议措施：</Text>
                        <ul style={{ marginTop: 4, paddingLeft: 20 }}>
                          {item.actions.map((action, index) => (
                            <li key={index} style={{ marginBottom: 2 }}>
                              {action}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        </Card>
      )}
    </div>
  );

  // 浮动模式
  if (floating && !expanded) {
    return (
      <div className="performance-floating">
        {renderSimpleView()}
      </div>
    );
  }

  // 抽屉模式
  return (
    <>
      {floating && !expanded && renderSimpleView()}
      <Drawer
        title={
          <Space>
            <DashboardOutlined />
            性能监控详情
            <Badge
              status={getScoreStatus(report.score)}
              text={`${report.score}分 - ${report.grade}`}
            />
          </Space>
        }
        placement="right"
        size="large"
        open={floating ? expanded : visible}
        onClose={() => {
          if (floating) {
            setExpanded(false);
          } else {
            onClose?.();
          }
        }}
        extra={
          <Space>
            <Switch
              checked={autoRefresh}
              onChange={setAutoRefresh}
              checkedChildren="自动刷新"
              unCheckedChildren="手动刷新"
            />
          </Space>
        }
      >
        {renderDetailedView()}
      </Drawer>
    </>
  );
};

export default PerformanceMonitor; 