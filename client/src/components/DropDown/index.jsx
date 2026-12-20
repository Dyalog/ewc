import { useEffect } from 'react';
import { useAppData } from '../../hooks';
import { excludeKeys, getFontStyles, isEmpty, parseFlexStyles } from '../../utils';

const DropDown = ({ title, data, style, customStyles, parentData, alignRight }) => {
  const { socket, findCurrentData } = useAppData();

  useEffect(() => {
    const handleShortcut = (event) => {
      Object.keys(data).forEach((key) => {
        const itemCaption = data[key]?.Properties?.Caption;
        const shortcutKey = itemCaption?.includes("&")
          ? itemCaption.charAt(itemCaption.indexOf("&") + 1).toLowerCase()
          : null;

        if (shortcutKey && event.altKey && event.key.toLowerCase() === shortcutKey) {
          handleSelectEvent(data[key]?.ID, data[key]?.Properties);
        }
      });
    };

    document.addEventListener("keydown", handleShortcut);
    return () => document.removeEventListener("keydown", handleShortcut);
  }, [data]);


  const handleSelectEvent = (id, Properties) => {
    const { Event } = Properties;
    const selectEvent = JSON.stringify({
      Event: {
        EventName: 'Select',
        ID: id,
      },
    });
    const exists = Event &&
      Event.some((item) => item[0]?.toLowerCase() === 'select');
    if (!exists) return;
    socket.send(selectEvent);
  };

  const handleDropDownEvent = () => {
    console.log('data', data, 'parentData', parentData);
    const { Event, ID } = parentData?.Properties || {};

    const exists = Event && Event.some((item) => item[0] === 'DropDown');
    if (!exists) return;

    socket.send(JSON.stringify({
      Event: {
        EventName: 'DropDown',
        ID: ID || parentData?.ID,
      },
    }));
  };

  // The items of one Menu, as a dropdown. A Menu inside a Menu (⎕WC nests them
  // freely: File > Recent > ...) cascades to the side when hovered, and its own
  // items are rendered the same way, to any depth.
  const renderItems = (items) => (
    <div className='dropdown'>
      {Object.keys(items).map((key) => {
        const item = items[key];
        const itemProps = item?.Properties;
        const itemFont = findCurrentData(itemProps?.FontObj);
        const itemFontStyles = itemFont ? getFontStyles(itemFont, 12) : {};
        const itemCustomStyles = itemProps?.CSS ? parseFlexStyles(itemProps.CSS) : {};

        // A ⎕WC Separator is a child of the Menu, not a MenuItem with a
        // magic caption — it draws as a divider and cannot be selected.
        if (itemProps?.Type === 'Separator') {
          return (
            <div
              key={item?.ID}
              id={item?.ID}
              className='dropdown-separator'
              style={itemCustomStyles}
            />
          );
        }

        const active = itemProps?.Active !== 0;
        const style = {
          ...itemFontStyles,
          ...itemCustomStyles,
          ...(active ? {} : { opacity: 0.4, cursor: 'default' }),
        };

        if (itemProps?.Type === 'Menu') {
          const children = excludeKeys(item);
          return (
            <div
              key={item?.ID}
              id={item?.ID}
              className={'dropdown-item dropdown-submenu' + (active ? '' : ' inactive')}
              style={style}
            >
              <span className='dropdown-submenu-caption'>{itemProps?.Caption?.replace('&', '')}</span>
              {!isEmpty(children) && renderItems(children)}
            </div>
          );
        }

        return (
          <div
            key={item?.ID}
            id={item?.ID}
            className='dropdown-item'
            style={style}
            onClick={(e) => {
              e.stopPropagation();
              active && handleSelectEvent(item?.ID, itemProps);
            }}
          >
            {itemProps?.Caption?.replace('&', '')}
          </div>
        );
      })}
    </div>
  );

  return (
    <div style={{
        fontSize: '12px',
        marginLeft: '7px',
        cursor: 'pointer',
        zIndex: '1000',
        ...style,
        ...customStyles
      }}
      className={'menu-item' + (alignRight ? ' menu-right' : '')}
      onMouseEnter={handleDropDownEvent}>
      {title}
      {renderItems(data)}
    </div>
  );
};

export default DropDown;
