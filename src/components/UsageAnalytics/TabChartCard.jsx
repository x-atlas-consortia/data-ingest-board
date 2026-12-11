import React, { memo, useState, useMemo, useRef } from 'react'
import { Card, Radio, Space, Tour } from 'antd'
import ChartWithLegend from '../Visualizations/ChartWithLegend'
import ChartCardActions from './ChartCardActions'

const TabChartCard = memo(({ title, subTitle, data, chartType, footer }) => {
    const tut1 = useRef(null); const tut2 = useRef(null); const tut3 = useRef(null);
    const TOUR_KEY = 'viz.tour.TabChartCard'
    const [tourRunning, setTourRunning] = useState(() => {
        const saved = localStorage.getItem(TOUR_KEY);
        return saved == null;
    });

    const [tabPlacement, setTabPlacement] = useState(data?.[0]?.value)
    const changeTabPlacement = (e) => {
        setTabPlacement(e.target.value)
    }
    const currentChartData = data?.find((tab) => tab.value === tabPlacement)
    const [logScales, setLogScales] = useState({
        [tabPlacement]:
            currentChartData?.optionsMenu?.logScale?.checked || false
    })
    const changeLogScale = (checked) => {
        setLogScales((prev) => ({
            ...prev,
            [tabPlacement]: checked
        }))
    }
    const isBarChart = chartType === 'Bar'
    const chartProps = useMemo(() => {
        let valueAxisName = isBarChart ? 'xAxis' : 'yAxis'
        return {
            ...currentChartData?.config,
            [valueAxisName]: {
                ...currentChartData?.config?.[valueAxisName],
                scaleLog: logScales[tabPlacement]
            }
        }
    }, [currentChartData, logScales, tabPlacement])

    const closeTour = () => {
        setTourRunning(false)
        localStorage.setItem(TOUR_KEY, true)
    }

    const tourSteps = [
        {
            title: 'Related charts',
            description: 'Click a tab to view related charts.',
            target: () => tut1.current
        },
        {
            title: 'Chart features',
            description: (
                <ul>
                    <li>Hover over bars, lines and/or axis labels (stacked charts) to view more information.</li>
                    <li>
                        Zoom charts by holding down Ctrl/CMD while scrolling
                        mouse. Click and hold/drag to pan.
                    </li>
                </ul>
            ),
            target: () => tut2.current
        },
        {
            title: 'Other Actions',
            description: 'Click to see other actions.',
            target: () => tut3.current
        }
    ]

    return (
        <div className='c-usageCard c-usageCard--tab w-100'>
            <Card
                title={title}
                extra={
                    <div ref={tut3}>
                        <ChartCardActions
                            indexKey={tabPlacement}
                            config={currentChartData}
                            logScale={logScales[tabPlacement]}
                            onChangeLogScale={changeLogScale}
                        />
                    </div>
                }
            >
                <p>{subTitle}</p>
                <Space style={{ marginBottom: 24 }} ref={tut1}>
                    <Radio.Group
                        value={tabPlacement}
                        onChange={changeTabPlacement}
                    >
                        {data?.map((tab) => (
                            <Radio.Button key={tab.value} value={tab.value}>
                                {tab.label}
                            </Radio.Button>
                        ))}
                    </Radio.Group>
                </Space>

                <div ref={tut2}>
                    <ChartWithLegend
                        chartType={currentChartData?.chartType || chartType}
                        legendLayout={'none'}
                        key={currentChartData?.value}
                        chartId={tabPlacement}
                        providerProps={currentChartData?.providerProps}
                        {...chartProps}
                    />
                </div>

                {currentChartData?.footer && (
                    <span>{currentChartData.footer}</span>
                )}
                {footer && (
                    <div className='ant-card-actions pt-2 mt-2'>{footer}</div>
                )}
            </Card>
            <Tour open={tourRunning} onClose={closeTour} steps={tourSteps} />
        </div>
    )
})

export default TabChartCard
