import React, { memo, useState, Fragment } from 'react'
import { Tabs } from 'antd'
import DetailSuspence from '@/components/DetailSuspence'
import SQL from '@/lib/helpers/sql'
import THEME from '@/lib/helpers/theme'
import TabChartCard from './TabChartCard'
import {
    formatBytes,
    formatNum,
    formatAxisDate,
    dataToArrayofObjects
} from '@/lib/helpers/general'
import BasicCard from './BasicCard'
import TableCard from './TableCard'
import InbarCell from './InbarCell'
import UI_BLOCKS from '@/lib/helpers/uiBlocks'

const onBuildToolTip = (id, e, d, { subGroupLabels, row, formatter, title }) => {
    return UI_BLOCKS.visualizations.onBuildToolTip(id, e, d, {subGroupLabels, row, formatter, title})
}

const downloadsCharts = (from, to) => {
    return [
        {
            component: (
                <DetailSuspence
                    key="fileDownloads"
                    suspenseBlockStyle={true}
                    query={[
                        SQL.fileDownloads.monthly({ from, to }),
                        SQL.fileDownloads.monthlyDatasetPullsTouched({
                            from,
                            to
                        })
                    ]}
                    buildCallback={(rawData) => {
                        const data = dataToArrayofObjects(rawData[0])
                        const datasetPullsTouchedData = dataToArrayofObjects(
                            rawData[1]
                        )
                        const _onBuildToolTip = (id, e, d, formatter) => {
                            return `<span class="text-muted">${formatAxisDate(
                                d.label,
                                true
                            )}</span><br><strong>${formatter(d.value)}</strong>`
                        }
                        const config = [
                            {
                                label: 'Data transferred (TB)',
                                value: 'bytes',
                                optionsMenu: {
                                    logScale: {
                                        checked: true
                                    }
                                },
                                providerProps: {
                                    onBuildToolTip: (id, e, d) => {
                                        return _onBuildToolTip(id, e, d, formatBytes)
                                    }
                                },
                                config: {
                                    data: data.map((d) => ({
                                        id: d.time_bucket,
                                        label: d.time_bucket,
                                        value: d.total_bytes_transferred
                                    })),
                                    style: {
                                        monoColor: THEME.visualizations.defaultFill,
                                        valueFormatter: ({ d, v }) => {
                                            return formatBytes(v)
                                        }
                                    },
                                    yAxis: {
                                        scaleLog: true,
                                        formatter: (v, i) => formatBytes(v)
                                    },
                                    xAxis: {
                                        formatter: (v, i) =>
                                            formatAxisDate(v, i == 0)
                                    }
                                }
                            },
                            {
                                label: 'Files',
                                value: 'files',
                                optionsMenu: {
                                    logScale: {
                                        checked: true
                                    }
                                },
                                providerProps: {
                                    onBuildToolTip: (id, e, d) => {
                                        return _onBuildToolTip(id, e, d, formatNum)
                                    }
                                },
                                config: {
                                    data: data.map((d) => ({
                                        id: d.time_bucket,
                                        label: d.time_bucket,
                                        value: d.files
                                    })),
                                    style: {
                                        monoColor: THEME.visualizations.defaultFill,
                                        valueFormatter: ({ d, v }) => {
                                            return formatNum(v)
                                        }
                                    },
                                    yAxis: {
                                        scaleLog: true,
                                        formatter: (v, i) => formatNum(v)
                                    },
                                    xAxis: {
                                        formatter: (v, i) =>
                                            formatAxisDate(v, i == 0)
                                    }
                                }
                            },
                            {
                                label: 'Dataset pulls',
                                value: 'dataset_pulls',
                                footer: (
                                    <small>
                                        <strong>Dataset pulls:</strong> one user
                                        downloading any files from one dataset
                                        on one day counts as one pull, however
                                        many files that is. Monthly bars add up
                                        the pulls on each day of the month.
                                    </small>
                                ),
                                optionsMenu: {
                                    logScale: {
                                        checked: true
                                    }
                                },
                                providerProps: {
                                    onBuildToolTip: (id, e, d) => {
                                        return _onBuildToolTip(id, e, d, formatNum)
                                    }
                                },
                                config: {
                                    data: datasetPullsTouchedData.map((d) => ({
                                        id: d.time_bucket,
                                        label: d.time_bucket,
                                        value: d.dataset_pulls
                                    })),
                                    style: {
                                        monoColor: THEME.visualizations.defaultFill,
                                        valueFormatter: ({ d, v }) => {
                                            return formatNum(v)
                                        }
                                    },
                                    yAxis: {
                                        scaleLog: true,
                                        formatter: (v, i) => formatNum(v)
                                    },
                                    xAxis: {
                                        formatter: (v, i) =>
                                            formatAxisDate(v, i == 0)
                                    }
                                }
                            },
                            {
                                label: 'Datasets touched',
                                value: 'datasets_touched',
                                footer: (
                                    <small>
                                        <strong>Datasets touched:</strong> the
                                        number of distinct datasets that had at
                                        least one file downloaded that month, by
                                        anyone.
                                    </small>
                                ),
                                optionsMenu: {
                                    logScale: {
                                        checked: true
                                    }
                                },
                                providerProps: {
                                    onBuildToolTip: (id, e, d) => {
                                        return _onBuildToolTip(id, e, d, formatNum)
                                    }
                                },
                                config: {
                                    data: datasetPullsTouchedData.map((d) => ({
                                        id: d.time_bucket,
                                        label: d.time_bucket,
                                        value: d.datasets_touched
                                    })),
                                    style: {
                                        monoColor: THEME.visualizations.defaultFill,
                                        valueFormatter: ({ d, v }) => {
                                            return formatNum(v)
                                        }
                                    },
                                    yAxis: {
                                        scaleLog: true,
                                        formatter: (v, i) => formatNum(v)
                                    },
                                    xAxis: {
                                        formatter: (v, i) =>
                                            formatAxisDate(v, i == 0)
                                    }
                                }
                            }
                        ]
                        return (
                            <TabChartCard
                                title='Monthly usage'
                                chartType='Column'
                                subTitle={`Pick a measure. From ${from} to ${to}`}
                                data={config}
                                footer={
                                    <small>
                                        <strong>Why this view:</strong> volume,
                                        file counts and pulls tell different
                                        stories. A single user syncing a CODEX
                                        dataset can add millions of files in one
                                        month, so a dataset pull, one user
                                        taking files from one dataset on one
                                        day, is a steadier measure of demand.
                                    </small>
                                }
                            />
                        )
                    }}
                />
            )
        },
        {
            component: (
                <div className='row mt-2' key='data-transferred-by-assay--active-users-by-month'>
                    <div className='col-lg-6'>
                        <DetailSuspence
                            key='data-transferred-by-assay'
                            suspenseBlockStyle={true}
                            query={SQL.fileDownloads.perAssay({ from, to })}
                            buildCallback={(rawData) => {
                                const data = dataToArrayofObjects(rawData)

                                const formattedData = {}
                                const subGroupLabels = {}
                                for (const d of data) {
                                    formattedData[d.time_bucket] = {
                                        ...(formattedData[d.time_bucket] || {}),
                                        [d.assay]: d.total_bytes_transferred
                                    }
                                    subGroupLabels[d.assay] = d.assay
                                }
                                const config = {
                                    providerProps: {
                                        onBuildToolTip: (id, e, d) => {
                                            
                                            return onBuildToolTip(id, e, d, {
                                                row:
                                                    formattedData[d] ||
                                                    formattedData[d.data.group],
                                                subGroupLabels,
                                                formatter: formatBytes,
                                                title: !e.stacked ? formatAxisDate(d.data.group,true) : formatAxisDate(d,true)
                                            })
                                        }
                                    },
                                    optionsMenu: {
                                        logScale: {
                                            checked: true
                                        }
                                    },
                                    data: Object.keys(formattedData).map(
                                        (time_bucket) => ({
                                            id: time_bucket,
                                            group: time_bucket,
                                            ...formattedData[time_bucket]
                                        })
                                    ),
                                    yAxis: {
                                        scaleLog: true,
                                        formatter: (v, i) => formatBytes(v)
                                    },
                                    xAxis: {
                                        formatter: (v, i) => formatAxisDate(v)
                                    },
                                    style: {
                                        valueFormatter: ({ d, v }) => {
                                            return formatBytes(v)
                                        }
                                    },
                                    legendLayout: 'flex',
                                    subGroupLabels
                                }

                                return (
                                    <BasicCard
                                        chartId='data-transferred-by-assay'
                                        chartType='StackedColumn'
                                        title='Data transferred by assay, per month'
                                        subTitle={`Dataset types grouped to their base assay (pipeline suffix removed). Seven largest by all-time volume, the rest as Other. NA is mostly uploads and publications. From ${from} to ${to}`}
                                        data={config}
                                        footer={
                                            <small>
                                                <strong>Why this view:</strong>{' '}
                                                shows which data modalities
                                                drive demand over time and when
                                                a new assay starts to be picked
                                                up.
                                            </small>
                                        }
                                    />
                                )
                            }}
                        />
                    </div>
                    <div className='col-lg-6'>
                        <DetailSuspence
                            key='active-users-by-month'
                            suspenseBlockStyle={true}
                            query={SQL.fileDownloads.activeUsers({ from, to })}
                            buildCallback={(rawData) => {
                                const list = dataToArrayofObjects(rawData)
                                const data = []
                                for (const item of list) {
                                    data.push({
                                        time_bucket: item.time_bucket,
                                        type: 'new_users',
                                        count: item.new_users,
                                        label: 'New'
                                    })
                                    data.push({
                                        time_bucket: item.time_bucket,
                                        type: 'returning_users',
                                        count: item.returning_users,
                                        label: 'Returning'
                                    })
                                }

                                const formattedData = {}
                                const subGroupLabels = {}
                                for (const d of data) {
                                    formattedData[d.time_bucket] = {
                                        ...(formattedData[d.time_bucket] || {}),
                                        [d.type]: d.count
                                    }
                                    subGroupLabels[d.type] = d.label
                                }
                                const config = {
                                    providerProps: {
                                        onBuildToolTip: (id, e, d) => {
                                            return onBuildToolTip(id, e, d, {
                                                row:
                                                    formattedData[d] ||
                                                    formattedData[d.data.group],
                                                subGroupLabels,
                                                formatter: formatNum,
                                                title: !e.stacked ? formatAxisDate(d.data.group,true) : formatAxisDate(d,true)
                                            })
                                        }
                                    },
                                    // optionsMenu: {
                                    //     logScale: {
                                    //         checked: true
                                    //     }
                                    // },
                                    data: Object.keys(formattedData).map(
                                        (time_bucket) => ({
                                            id: time_bucket,
                                            group: time_bucket,
                                            ...formattedData[time_bucket]
                                        })
                                    ),
                                    yAxis: {
                                        // scaleLog: true,
                                        formatter: (v, i) => formatNum(v)
                                    },
                                    xAxis: {
                                        formatter: (v, i) => formatAxisDate(v)
                                    },
                                    style: {
                                        valueFormatter: ({ d, v }) => {
                                            return formatNum(v)
                                        }
                                    },
                                    legendLayout: 'flex',
                                    subGroupLabels
                                }

                                return (
                                    <BasicCard
                                        key='active-users-by-month'
                                        title='Active Users by Month'
                                        subTitle={`Tracking user engagement and retention. From ${from} to ${to}`}
                                        data={config}
                                        chartType='StackedColumn'
                                        footer={
                                            <small>
                                                <strong>Why this view:</strong>{' '}
                                                new-user acquisition and retention are the clearest signal of growing reach; volume alone can grow from a handful of repeat users.
                                            </small>
                                        }
                                    />
                                )
                            }}
                        />
                    </div>
                </div>
            )
        },
        {
            component: (
                <DetailSuspence
                    key="datasetTypes"
                    suspenseBlockStyle={true}
                    query={SQL.fileDownloads.datasetTypes({ from, to })}
                    buildCallback={(rawData) => {
                        const data = dataToArrayofObjects(rawData)
                        const columns = [
                            {
                                title: 'Dataset type',
                                dataIndex: 'dataset_type',
                                key: 'dataset_type',
                                width: '250px'
                            },
                            {
                                title: 'Assay',
                                dataIndex: 'assay',
                                key: 'assay',
                                width: '190px'
                            },
                            {
                                title: 'TB',
                                dataIndex: 'terabytes',
                                key: 'terabytes',
                                minWidth: '150px',
                                render: (text) => <InbarCell text={text} />
                            },
                            {
                                title: 'Files',
                                dataIndex: 'files',
                                key: 'files',
                                render: (text) => <span>{formatNum(text)}</span>
                            },
                            {
                                title: 'Users',
                                dataIndex: 'users',
                                key: 'users',
                                render: (text) => <span>{formatNum(text)}</span>
                            },
                            {
                                title: 'Datasets',
                                dataIndex: 'datasets',
                                key: 'datasets',
                                render: (text) => <span>{formatNum(text)}</span>
                            },
                            {
                                title: 'Median MB',
                                dataIndex: 'median_mb',
                                key: 'median_mb'
                            }
                        ]
                        return (
                            <TableCard
                                data={data}
                                columns={columns}
                                tableProps={{rowKey: (record) => `${record.dataset_type}-${record.assay}`}}
                                title='Dataset Types'
                                subTitle={`One row per dataset type including pipeline. Median file size helps explain file-count vs volume differences. From ${from} to ${to}`}
                            />
                        )
                    }}
                />
            )
        },
        {
            component: (
                <DetailSuspence
                    key="popularDatasets"
                    suspenseBlockStyle={true}
                    query={SQL.fileDownloads.popularDatasets({ from, to })}
                    buildCallback={(rawData) => {
                        const data = dataToArrayofObjects(rawData)
                        const columns = [
                            {
                                title: 'ID',
                                dataIndex: 'application_id',
                                key: 'application_id'
                            },
                            {
                                title: 'Dataset type',
                                dataIndex: 'dataset_type',
                                key: 'dataset_type',
                                width: '250px'
                            },
                            {
                                title: 'Users',
                                dataIndex: 'users',
                                key: 'users',
                                render: (text) => (
                                    <span className='c-inbar'>
                                        <span
                                            className='js-inbar c-inbar__fill'
                                            data-value={text}
                                        ></span>
                                        <span className='c-inbar__text'>
                                            {' '}
                                            {text}
                                        </span>
                                    </span>
                                )
                            },
                            {
                                title: 'Orgs',
                                dataIndex: 'orgs',
                                key: 'orgs',
                                render: (text) => <span>{formatNum(text)}</span>
                            },

                            {
                                title: 'Files',
                                dataIndex: 'files',
                                key: 'files',
                                render: (text) => <span>{formatNum(text)}</span>
                            },

                            {
                                title: 'Unique files',
                                dataIndex: 'unique_files',
                                key: 'unique_files',
                                render: (text) => <span>{formatNum(text)}</span>
                            },
                            {
                                title: 'TB',
                                dataIndex: 'terabytes',
                                key: 'terabytes',
                                minWidth: '150px'
                            },
                            {
                                title: 'Last download',
                                dataIndex: 'last_download',
                                key: 'last_download'
                            }
                        ]
                        return (
                            <TableCard
                                data={data}
                                columns={columns}
                                tableProps={{rowKey: (record) => `${record.application_id}-${record.dataset_type}`}}
                                title='Most widely used datasets'
                                subTitle={`Top 50 entities by distinct users. Unique files is the number of different files taken; the gap to Files shows repeat downloads. From ${from} to ${to}`}
                                footer={
                                    <small>
                                        <strong>Why this view:</strong> ranking
                                        by distinct users, rather than bytes,
                                        surfaces the datasets with the broadest
                                        community value. Good candidates for
                                        featuring or caching.
                                    </small>
                                }
                            />
                        )
                    }}
                />
            )
        }
    ]
}

const locationsCharts = (from, to) => {
    return [
        {
            component: (
                <DetailSuspence
                    key="locations"
                    suspenseBlockStyle={true}
                    query={SQL.fileDownloads.locations({ from, to })}
                    buildCallback={(rawData) => {
                        const data = dataToArrayofObjects(rawData).filter(
                            (d) => d.total_bytes_transferred !== 0
                        )
                        const onBuildToolTip = (id, e, d) => {
                            return `<div class="c-visualizations__tooltipWrap">
                                <strong>${d.data.country}</strong> <br>
                                <span>${formatBytes(d.data.total_bytes_transferred)}</span> <br>
                                <span>${formatNum(d.data.files)} files</span> <br>
                                <span>${formatNum(d.data.users)} users</span>
                                
                            </div>`
                        }
                        const config = [
                            {
                                label: 'Data transferred (TB)',
                                value: 'locations-bytes',
                                optionsMenu: {
                                    logScale: {
                                        checked: true
                                    }
                                },
                                providerProps: {
                                    onBuildToolTip
                                },
                                config: {
                                    data: data.map((d) => ({
                                        id: d.country,
                                        label: d.country,
                                        value: d.total_bytes_transferred,
                                        data: d
                                    })),
                                    style: {
                                        margin: {left: 0},
                                        valueFormatter: ({ d, v }) => {
                                            return formatBytes(v)
                                        }
                                    },
                                    xAxis: {
                                        scaleLog: true,
                                        formatter: (v) => formatBytes(v)
                                    }
                                }
                            },
                            {
                                label: 'Users',
                                value: 'locations-users',
                                providerProps: {
                                    onBuildToolTip
                                },
                                config: {
                                    data: data.map((d) => ({
                                        id: d.country,
                                        label: d.country,
                                        value: d.users,
                                        data: d
                                    })),
                                    style: {
                                        valueFormatter: ({ d, v }) => {
                                            return formatNum(v)
                                        }
                                    },
                                    xAxis: {
                                        //scaleLog: true,
                                        formatter: (v) => formatNum(v)
                                    }
                                }
                            },
                            {
                                label: 'Files',
                                value: 'locations-files',
                                providerProps: {
                                    onBuildToolTip
                                },
                                config: {
                                    data: data.map((d) => ({
                                        id: d.country,
                                        label: d.country,
                                        value: d.files,
                                        data: d
                                    })),
                                    style: {
                                        valueFormatter: ({ d, v }) => {
                                            return formatNum(v)
                                        }
                                    },
                                    xAxis: {
                                        //scaleLog: true,
                                        formatter: (v) => formatNum(v)
                                    }
                                }
                            }
                        ]
                        return (
                            <TabChartCard
                                title='Countries'
                                subTitle={`Destination country from the download IP. From ${from} to ${to}`}
                                data={config}
                                chartType='Bar'
                                footer={
                                    <small>
                                        <strong>Why this view:</strong>{' '}
                                        international reach for reporting.
                                    </small>
                                }
                            />
                        )
                    }}
                />
            )
        },
        {
            component: (
                <DetailSuspence
                    key="organizations"
                    suspenseBlockStyle={true}
                    query={SQL.fileDownloads.organizations({ from, to })}
                    buildCallback={(rawData) => {
                        const data = dataToArrayofObjects(rawData)
                        const columns = [
                            {
                                title: 'Organization',
                                dataIndex: 'organization',
                                key: 'organization'
                            },
                            {
                                title: 'Country',
                                dataIndex: 'country',
                                key: 'country'
                            },
                            {
                                title: 'Users',
                                dataIndex: 'users',
                                key: 'users'
                            },
                            {
                                title: 'TB',
                                dataIndex: 'terabytes',
                                key: 'terabytes',
                                minWidth: '150px',
                                render: (text) => <InbarCell text={text} />
                            },
                            {
                                title: 'Files',
                                dataIndex: 'files',
                                key: 'files'
                            },
                            {
                                title: 'Datasets',
                                dataIndex: 'datasets',
                                key: 'datasets'
                            },
                            {
                                title: 'Assays',
                                dataIndex: 'assays',
                                key: 'assays'
                            },
                            {
                                title: 'Active Months',
                                dataIndex: 'active_months',
                                key: 'active_months'
                            },
                            {
                                title: 'First',
                                dataIndex: 'first_download',
                                key: 'first_download'
                            },
                            {
                                title: 'Last',
                                dataIndex: 'last_download',
                                key: 'last_download'
                            }
                        ]
                        return (
                            <TableCard
                                data={data}
                                columns={columns}
                                title='Organizations'
                                subTitle={`Top 50 by volume, grouped by the registrable part of the user's login domain. github.com, orcid.org and gmail.com are sign-in providers that hide the real institution; UNDETERMINED could not be parsed. Country is the most common download country. From ${from} to ${to}`}
                            />
                        )
                    }}
                />
            )
        },
        {
            component: (
                <DetailSuspence
                    key="cities"
                    suspenseBlockStyle={true}
                    query={SQL.fileDownloads.topCities({ from, to })}
                    buildCallback={(rawData) => {
                        const data = dataToArrayofObjects(rawData)
                        const columns = [
                            {
                                title: 'City',
                                dataIndex: 'city',
                                key: 'city'
                            },
                            {
                                title: 'Region',
                                dataIndex: 'region',
                                key: 'region'
                            },
                            {
                                title: 'Country',
                                dataIndex: 'country',
                                key: 'country'
                            },
                            {
                                title: 'Users',
                                dataIndex: 'users',
                                key: 'users'
                            },
                            {
                                title: 'TB',
                                dataIndex: 'terabytes',
                                key: 'terabytes',
                                minWidth: '150px',
                                render: (text) => <InbarCell text={text} />
                            },
                            {
                                title: 'Files',
                                dataIndex: 'files',
                                key: 'files'
                            }
                        ]
                        return (
                            <TableCard
                                data={data}
                                columns={columns}
                                title='Top cities'
                                subTitle={`Top 25 destination cities by volume. From ${from} to ${to}`}
                            />
                        )
                    }}
                />
            )
        },
                {
            component: (
                <DetailSuspence
                    key="map"
                    suspenseBlockStyle={true}
                    query={SQL.fileDownloads.topCities({ from, to })}
                    buildCallback={(rawData) => {
                        const data = dataToArrayofObjects(rawData)
                        const onBuildToolTip = (id, e, d) => {
                            return `<div>
                                <span>${d.data.city !== d.data.region ? d.data.city + ', ' : ''}${d.data.region}, ${d.data.country}</span> <br>
                                <span>${d.data.terabytes} TB</span> <br>
                                <span>${formatNum(d.data.files)} files</span> <br>
                                <span>${formatNum(d.data.users)} users</span>
                                
                            </div>`
                        }
                        const exportConfig = {
                            data,
                            columns: [
                                { key: 'city', title: 'City' },
                                { key: 'region', title: 'Region' },
                                { key: 'country', title: 'Country' },
                                { key: 'terabytes', title: 'TB' },
                                { key: 'files', title: 'Files' },
                                { key: 'users', title: 'Users' }
                            ]
                        }
                        const config = [
                            {
                                label: 'United States',
                                value: 'unitedStates',
                                chartType: 'USA',
                                providerProps: {
                                    onBuildToolTip
                                },
                                export: exportConfig,
                                config: {
                                    data: data.filter((d) => d.country === 'United States of America').map((d) => ({
                                        id: d.city,
                                        label: d.city,
                                        value: d.terabytes,
                                        data: d
                                    })),
                                }
                            },
                            {
                                label: 'World',
                                value: 'world',
                                chartType: 'World',
                                providerProps: {
                                    onBuildToolTip
                                },
                                export: exportConfig,
                                config: {
                                    data: data.map((d) => ({
                                        id: d.country,
                                        label: d.country,
                                        value: d.terabytes,
                                        data: d
                                    })),
                                    // style: {
                                    //     valueFormatter: ({ d, v }) => {
                                    //         return formatNum(v)
                                    //     }
                                    // },
                                }
                            }
                        ]
                        return (
                            <TabChartCard
                                title='Countries'
                                subTitle={`Destination country from the download IP. From ${from} to ${to}`}
                                data={config}
                                chartType='Bar'
                                footer={
                                    <small>
                                        <strong>Why this view:</strong>{' '}
                                        international reach for reporting.
                                    </small>
                                }
                            />
                        )
                    }}
                />
            )
        }
    ]
}

const FileDownloads = memo(({ from, to }) => {
    const items = [
        {
            key: 'downloads',
            label: 'Downloads',
            children: (
                <div key='downloads-charts'>
                    {downloadsCharts(from, to).map((chart, i) => chart.component)}
                </div>
            )
        },
        {
            key: 'locations',
            label: 'Locations',
            children: (
                <div key='locations-charts'>
                    {locationsCharts(from, to).map((chart) => chart.component)}
                </div>
            )
        }
    ]

    const [activeTab, setActiveTab] = useState('downloads')

    return (
        <div>
            <Tabs
                defaultActiveKey={activeTab}
                items={items}
                onChange={setActiveTab}
            />
        </div>
    )
})

export default FileDownloads
