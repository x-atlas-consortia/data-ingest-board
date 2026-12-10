import React, { memo, useRef, useEffect, useContext } from 'react'
import { Card, Button } from 'antd'
import { DownloadOutlined } from '@ant-design/icons'
import SearchFilterTable from '@/components/DataTable/SearchFilterTable'
import TABLE from '@/lib/helpers/table'
import UsageContext from '@/context/UsageContext'

const TableCard = memo(({ title, subTitle, data, columns, footer, tableProps }) => {
    const tableRef = useRef(null)
    const { from, to } = useContext(UsageContext)

    const renderInbars = () => {
        //const cells = tableRef.current.querySelectorAll('.js-inbar')

        const items = Array.from(document.querySelectorAll('.js-inbar'));

        // Group by the second class in each element's classList
        const groupedElements = Object.groupBy(items, (el) => {
            // Find the class that isn't the base 'item' class
            const categoryClass = el.getAttribute('data-cat');
            return categoryClass || 'uncategorized';
        });

        for (const key in groupedElements) {
            const cells = groupedElements[key]
            // 1. Extract all numeric values to find the maximum
            const values = Array.from(cells).map(
                (cell) => parseFloat(cell.getAttribute('data-value')) || 0
            )
            const maxVal = Math.max(...values, 1) // prevent division by zero

            // 2. Build the inbars proportionally
            cells.forEach((cell) => {
                const val = parseFloat(cell.getAttribute('data-value')) || 0
                const percentage = (val / (maxVal * 2)) * 100

                // Wrap existing text or set content cleanly

                cell.style.width = `${percentage}%`
            })
        }
    }

    useEffect(() => {
        if (tableRef.current != null) {
            // Do something with the table reference
            renderInbars()
        }
    }, [])

    const exportCSV = () => {
        const filename = `${title.toDashedCase()}-${from}-${to}.csv`
        TABLE.generateCSVFile(data, filename, columns)
    }

    return (
        <div className='c-usageCard c-usageCard--table'>
          <Card
            title={title}
            extra={
              
                <Button
                    type='primary'
                    onClick={exportCSV}
                    data-gtm-info={title.toDashedCase()}
                    data-gtm-action='export'
                    icon={<DownloadOutlined />}
                    size={'small'}
                >
                    CSV
                </Button>
            }
        >
            <p className='ant-card-description'>{subTitle}</p>
            <div ref={tableRef}>
                <SearchFilterTable
                    data={data}
                    columns={columns}
                    tableProps={{
                        ...tableProps,
                        size: 'small',
                        pagination: false,
                        scroll: { y: 400, x: 'max-content' }
                    }}
                />
            </div>

            {footer && <div className='ant-card-actions pt-2 mt-4'>{footer}</div>}
        </Card>
        </div>
    )
})

export default TableCard
