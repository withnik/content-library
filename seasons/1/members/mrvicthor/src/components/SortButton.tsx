import { IconButton } from '@primer/react';
import { SortAscIcon, SortDescIcon } from '@primer/octicons-react';
import type { SortOrder } from '../../content/domain/ContentService';

type Props = {
    sortBy: SortOrder;
    handleSort: (sort: SortOrder) => void;
};

const SortButton = ({ sortBy, handleSort }: Props) => {
    const isNewest = sortBy === 'newest';
    const label = isNewest ? 'Sorted by newest' : 'Sorted by oldest';

    return (
        <IconButton
            type="button"
            size="large"
            icon={isNewest ? SortDescIcon : SortAscIcon}
            aria-label={label}
            description={`${label}. Click to sort by ${isNewest ? 'oldest' : 'newest'}`}
            onClick={() => handleSort(isNewest ? 'oldest' : 'newest')}
            className="my-2"
        />
    );
};

export default SortButton;
